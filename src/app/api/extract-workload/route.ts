import OpenAI from "openai";
import { NextResponse } from "next/server";
import { workloadExtractionSchema } from "@/lib/workloadExtractionSchema";
import { findModelPricing } from "@/lib/pricing";
import { WORKLOAD_EXTRACTION_SYSTEM_PROMPT } from "@/lib/workloadPrompt";
import {
  isWithinRateLimit,
  readJsonBody,
  RequestBodyTooLargeError,
  reserveDailyLlmBudget,
  settleDailyLlmBudget,
} from "@/lib/server/apiProtection";
import { isSupabaseConfigured } from "@/lib/server/supabase";

const MAX_DESCRIPTION_LENGTH = 5_000;
const MAX_COMPLETION_TOKENS = 1_200;
function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let reservation = 0;
  const usageDay = new Date().toISOString().slice(0, 10);
  let reservationHeld = false;

  try {
    if (!isSupabaseConfigured()) {
      return errorResponse(
        "AI intake is unavailable until the server database is configured. You can still use the manual form.",
        503
      );
    }

    let body: unknown;
    try {
      body = await readJsonBody(request, 16_000);
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return errorResponse("Request body is too large.", 413);
      }
      return errorResponse("Request body must be valid JSON.", 400);
    }

    const description =
      typeof body === "object" && body !== null && "description" in body
        ? body.description
        : undefined;

    if (typeof description !== "string" || description.trim().length === 0) {
      return errorResponse("Please provide a workload description.", 400);
    }
    if (description.length > MAX_DESCRIPTION_LENGTH) {
      return errorResponse(
        `Description is too long. Maximum ${MAX_DESCRIPTION_LENGTH} characters.`,
        413
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return errorResponse(
        "AI intake is not configured. You can still use the manual form.",
        503
      );
    }

    const withinLimit = await isWithinRateLimit(
      request,
      "extract-workload",
      10,
      15 * 60
    );
    if (!withinLimit) {
      return errorResponse("Too many extraction requests. Try again in 15 minutes.", 429);
    }

    const model = "openai/gpt-oss-20b";
    const modelPricing = findModelPricing("Groq", model);
    if (!modelPricing) {
      return errorResponse("The configured extraction model has no pricing record.", 503);
    }

    // UTF-8 bytes form a conservative upper bound for prompt token count.
    // Reserve the full possible request cost before calling the paid API.
    const promptBytes = new TextEncoder().encode(
      `${WORKLOAD_EXTRACTION_SYSTEM_PROMPT}\n${description}`
    ).length;
    reservation =
      (promptBytes / 1_000_000) * modelPricing.standard.inputPerMillion +
      (MAX_COMPLETION_TOKENS / 1_000_000) * modelPricing.standard.outputPerMillion;
    const reserved = await reserveDailyLlmBudget(reservation, usageDay);
    if (!reserved) {
      return errorResponse(
        "The shared daily AI budget has been reached. Please use the manual form; AI extraction becomes available again tomorrow UTC.",
        429
      );
    }
    reservationHeld = true;

    const client = new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1",
      timeout: 20_000,
      maxRetries: 0,
    });

    const response = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      messages: [
        { role: "system", content: WORKLOAD_EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: description },
      ],
    });

    const inputTokens = response.usage?.prompt_tokens;
    const outputTokens = response.usage?.completion_tokens;
    // If usage is absent, retain the full reservation. This is conservative.
    const actualCost = inputTokens !== undefined && outputTokens !== undefined
      ? (inputTokens / 1_000_000) * modelPricing.standard.inputPerMillion +
        (outputTokens / 1_000_000) * modelPricing.standard.outputPerMillion
      : reservation;
    await settleDailyLlmBudget(reservation, actualCost, usageDay);
    reservationHeld = false;

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return errorResponse("The AI returned an empty response. Please use the manual form.", 502);
    }

    let extracted: unknown;
    try {
      extracted = JSON.parse(content);
    } catch {
      return errorResponse("The AI response was not valid JSON. Please use the manual form.", 502);
    }

    const parsed = workloadExtractionSchema.safeParse(extracted);
    if (!parsed.success) {
      return errorResponse("The AI response did not match the workload form. Please use the manual form.", 502);
    }

    return NextResponse.json({ success: true, ...parsed.data });
  } catch (error) {
    if (reservationHeld) {
      // Count a failed request at its reserved maximum so provider-side errors
      // cannot silently create untracked spend.
      try {
        await settleDailyLlmBudget(reservation, reservation, usageDay);
      } catch {
        // A failed settlement leaves the reservation in place, which is safe
        // for the cap and can be reviewed in the database.
      }
    }
    console.error("Workload extraction failed:", error instanceof Error ? error.message : "unknown error");
    return errorResponse("AI extraction is temporarily unavailable. Please use the manual form.", 503);
  }
}
