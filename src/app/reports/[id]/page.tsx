import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";
import type { PortfolioResult } from "@/lib/portfolioEngine";

// Shared report content requires an ID-specific database read before rendering.
export const instant = false;

type ReportContext = { params: Promise<{ id: string }> };

async function loadResult(id: string): Promise<PortfolioResult | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const report = await getPublicReport(id);
    if (!report || typeof report.public_data !== "object" || report.public_data === null) return null;
    const result = (report.public_data as { result?: unknown }).result;
    if (typeof result !== "object" || result === null) return null;
    const value = result as Partial<PortfolioResult>;
    if (!Array.isArray(value.lines) || typeof value.currentMonthlyCostUSD !== "number") return null;
    return value as PortfolioResult;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ReportContext): Promise<Metadata> {
  const { id } = await params;
  const result = await loadResult(id);
  if (!result) return { title: "Shared VALENCE cost report" };

  const title = `VALENCE report · $${result.monthlySavingsUSD.toFixed(0)} estimated monthly savings`;
  const image = `/reports/${id}/opengraph-image`;
  return {
    title,
    description: `A public LLM cost analysis with ${result.lines.length} workload(s). Savings are estimates based on published model prices.`,
    openGraph: { title, description: "LLM workload costs and optimization estimates.", images: [image], type: "article" },
    twitter: { card: "summary_large_image", title, description: "LLM workload costs and optimization estimates.", images: [image] },
  };
}

function money(amount: number) {
  const decimals = Math.abs(amount) < 1 ? 4 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export default async function SharedReport({ params }: ReportContext) {
  const { id } = await params;
  const result = await loadResult(id);
  if (!result) notFound();

  return (
    <main className="page-shell shared-report">
      <Link className="brand" href="/">VALENCE<span>·</span></Link>
      <p className="eyebrow">PUBLIC COST REPORT</p>
      <h1>LLM cost analysis</h1>
      <p className="hero-description">Published model prices and deterministic cost estimates. This report contains workload details and excludes lead contact information.</p>
      <div className="metric-grid">
        <article className="metric-card"><span>Current monthly spend</span><strong>{money(result.currentMonthlyCostUSD)}</strong></article>
        <article className="metric-card"><span>Optimized monthly spend</span><strong>{money(result.optimizedMonthlyCostUSD)}</strong></article>
        <article className="metric-card metric-highlight"><span>Estimated monthly savings</span><strong>{money(result.monthlySavingsUSD)}</strong></article>
        <article className="metric-card"><span>Estimated annual savings</span><strong>{money(result.annualSavingsUSD)}</strong></article>
      </div>
      <section className="workload-results">
        <h2>Workloads</h2>
        {result.lines.map((line, index) => (
          <article className="workload-result" key={`${line.workload.provider}-${index}`}>
            <p className="eyebrow">WORKLOAD {index + 1} · {line.workload.taskType}</p>
            <h3>{line.workload.provider} · {line.workload.model}</h3>
            <p>{line.workload.requestsPerMonth.toLocaleString()} requests/month · {line.workload.inputTokens.toLocaleString()} average input tokens · {line.workload.outputTokens.toLocaleString()} average output tokens</p>
            <p>Estimated current cost {money(line.baseline.totalMonthlyCostUSD)} → optimized {money(line.optimization.optimizedMonthlyCostUSD)} per month.</p>
            <p>Suggested model: {line.optimization.recommendedProvider} · {line.optimization.recommendedModel}</p>
          </article>
        ))}
      </section>
      <p className="muted">Estimates depend on the assumptions entered and do not guarantee equivalent model quality or realized savings.</p>
    </main>
  );
}
