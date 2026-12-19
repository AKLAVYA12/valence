import { ImageResponse } from "next/og";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";

export const alt = "VALENCE LLM cost report with estimated savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let savings = 0;
  if (isSupabaseConfigured()) {
    try {
      const report = await getPublicReport(id);
      const publicData = report?.public_data as {
        result?: { monthlySavingsUSD?: number };
      } | undefined;
      if (typeof publicData?.result?.monthlySavingsUSD === "number") {
        savings = publicData.result.monthlySavingsUSD;
      }
    } catch {
      // Keep the preview useful even if the report lookup is temporarily down.
    }
  }

  const formattedSavings = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(savings);

  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "space-between", padding: 72, background: "#f6f8f3", color: "#14231e",
        fontFamily: "Arial, sans-serif",
      }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 4 }}>
          VALENCE<span style={{ color: "#e58e44" }}>·</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, color: "#176c52", letterSpacing: 3 }}>ESTIMATED MONTHLY SAVINGS</div>
          <div style={{ fontSize: 104, fontWeight: 700, marginTop: 14 }}>{formattedSavings}</div>
          <div style={{ fontSize: 28, color: "#62736c", marginTop: 16 }}>LLM cost analysis · deterministic price estimates</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#62736c" }}>Understand your AI spend. Optimize every token.</div>
      </div>
    ),
    size
  );
}
