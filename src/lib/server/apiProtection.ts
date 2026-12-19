import { createHash } from "node:crypto";
import { callDatabaseFunction } from "./supabase";

export const DAILY_LLM_SPEND_LIMIT_USD = 5;

export class RequestBodyTooLargeError extends Error {}

export async function readJsonBody(request: Request, maximumBytes: number) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maximumBytes) throw new RequestBodyTooLargeError();
  if (!request.body) return {};

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maximumBytes) {
      await reader.cancel();
      throw new RequestBodyTooLargeError();
    }
    chunks.push(value);
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bodyBytes));
}

export function getHashedClientIp(request: Request) {
  // In production the platform appends the connecting address to this header.
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = request.headers.get("x-real-ip") ??
    (forwarded ? forwarded.split(",").at(-1)?.trim() : null) ??
    "unknown-client";
  const salt = process.env.RATE_LIMIT_HASH_SALT;
  if (!salt) throw new Error("RATE_LIMIT_HASH_SALT must be configured for IP rate limiting.");
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function isWithinRateLimit(
  request: Request,
  scope: string,
  maximumRequests: number,
  windowSeconds: number
) {
  const ipHash = getHashedClientIp(request);
  return callDatabaseFunction<boolean>("consume_rate_limit", {
    p_bucket_key: `${scope}:${ipHash}`,
    p_max_requests: maximumRequests,
    p_window_seconds: windowSeconds,
  });
}

export async function reserveDailyLlmBudget(
  amountUSD: number,
  day: string
) {
  return callDatabaseFunction<boolean>("reserve_llm_budget", {
    p_usage_day: day,
    p_amount_usd: amountUSD,
    p_daily_limit_usd: DAILY_LLM_SPEND_LIMIT_USD,
  });
}

export async function settleDailyLlmBudget(
  reservedUSD: number,
  actualUSD: number,
  day: string
) {
  await callDatabaseFunction<null>("settle_llm_budget", {
    p_usage_day: day,
    p_reserved_usd: reservedUSD,
    p_actual_usd: actualUSD,
  });
}
