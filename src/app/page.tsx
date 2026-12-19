"use client";

import { useState } from "react";
import DescriptionInput from "@/Components/DescriptionInput";
import ResultsDashboard from "@/Components/ResultsDashboard";
import WorkloadForm from "@/Components/WorkloadForm";
import { calculatePortfolioResults } from "@/lib/portfolioEngine";
import type { PortfolioResult } from "@/lib/portfolioEngine";
import type { Workload } from "@/lib/workloadSchema";

export default function Home() {
  const [extractedWorkload, setExtractedWorkload] =
    useState<Workload | null>(null);
  const [inferredFields, setInferredFields] = useState<string[]>([]);
  const [portfolioResult, setPortfolioResult] =
    useState<PortfolioResult | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [reportMessage, setReportMessage] = useState("");
  const [calculationError, setCalculationError] = useState("");

  async function handleWorkloadsSubmit(workloads: Workload[]) {
    const result = calculatePortfolioResults(workloads);
    if (!result) {
      setPortfolioResult(null);
      setReportId(null);
      setCalculationError(
        "Unable to calculate costs. Check that every model matches the pricing catalogue."
      );
      return;
    }

    setCalculationError("");
    setPortfolioResult(result);
    setReportId(null);
    setReportMessage("Saving a public, contact-free share link…");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Report sharing is unavailable.");
      setReportId(data.id);
      setReportMessage("");
    } catch (error) {
      setReportMessage(error instanceof Error ? error.message : "Report sharing is unavailable.");
    }
  }

  return (
    <main className="page-shell">
      <header className="hero">
        <a className="brand" href="#top" aria-label="VALENCE home">VALENCE<span>·</span></a>
        <div className="hero-copy" id="top">
          <p className="eyebrow">LLM COST INTELLIGENCE</p>
          <h1>Understand your AI spend.<br />Optimize every token.</h1>
          <p className="hero-description">
            Map your workloads to published model prices and see where changes could reduce your bill.
          </p>
        </div>
      </header>

      <section className="input-section" aria-labelledby="input-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">START WITH YOUR WORKLOAD</p>
            <h2 id="input-title">Describe it or enter the numbers</h2>
          </div>
          <p className="muted">Calculations stay in deterministic TypeScript. The optional AI only extracts fields from your description.</p>
        </div>

        <DescriptionInput
          onExtract={(workload, inferred) => {
            setExtractedWorkload(workload);
            setInferredFields(inferred);
          }}
        />
        <div className="form-divider"><span>OR ENTER WORKLOADS MANUALLY</span></div>
        <WorkloadForm
          key={extractedWorkload ? JSON.stringify(extractedWorkload) : "initial"}
          extractedWorkload={extractedWorkload}
          inferredFields={inferredFields}
          onWorkloadsSubmit={handleWorkloadsSubmit}
        />
        {calculationError && <p className="error-message" role="alert">{calculationError}</p>}
      </section>

      {portfolioResult && (
        <>
          {reportMessage && <p className="share-status" role="status">{reportMessage}</p>}
          <ResultsDashboard result={portfolioResult} reportId={reportId} />
        </>
      )}

      <footer className="site-footer">
        <span>VALENCE · Cost estimates, not a quality guarantee.</span>
        <span>Prices and model availability can change. Review sources before switching.</span>
      </footer>
    </main>
  );
}
