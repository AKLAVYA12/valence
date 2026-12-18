
"use client";

import { useState } from "react";
import DescriptionInput from "@/Components/DescriptionInput";
import WorkloadForm from "@/Components/WorkloadForm";
import { calculatePortfolioResults } from "@/lib/portfolioEngine";
import type { PortfolioResult } from "@/lib/portfolioEngine";

type Workload = {
  provider: string;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefixPercentage: number;
  batchEligiblePercentage: number;
};

export default function Home() {
  const [extractedWorkload, setExtractedWorkload] =
    useState<Workload | null>(null);

  const [submittedWorkloads, setSubmittedWorkloads] =
     useState<Workload[] | null>(null);

  const [inferredFields, setInferredFields] =
    useState<string[]>([]);
  
  const [portfolioResult, setPortfolioResult] =
  useState<PortfolioResult | null>(null);

const [calculationError, setCalculationError] =
  useState("");
  function handleWorkloadsSubmit(workloads: Workload[]) {
  const result = calculatePortfolioResults(workloads);

  if (!result) {
    setPortfolioResult(null);
    setCalculationError(
      "Unable to calculate costs. Check that all provider and model names match the pricing catalogue."
    );
    return;
  }

  setCalculationError("");
  setPortfolioResult(result);
}

  function handleExtract(
    workload: Workload,
    inferred: string[]
  ) {
    setExtractedWorkload(workload);
    setInferredFields(inferred);
  }
  return (
    <main>
      <h1>VALENCE</h1>
      <p>Know where your AI money goes.</p>

      <h2>Analyze your AI costs</h2>
      <p>
        Understand your current LLM spending and discover
        potential savings.
      </p>

      <DescriptionInput onExtract={handleExtract} />

      <WorkloadForm
      key={extractedWorkload ? JSON.stringify(extractedWorkload) : "initial"}
      extractedWorkload={extractedWorkload}
      inferredFields={inferredFields}
      onWorkloadsSubmit={handleWorkloadsSubmit}
       />
       {calculationError && <p>{calculationError}</p>}

{portfolioResult && (
  <section>
    <h2>Your AI Cost Analysis</h2>

    <h3>Current Monthly Spend</h3>
    <p>
      ${portfolioResult.currentMonthlyCostUSD.toFixed(2)}
    </p>

    <h3>Optimized Monthly Spend</h3>
    <p>
      ${portfolioResult.optimizedMonthlyCostUSD.toFixed(2)}
    </p>

    <h3>Potential Monthly Savings</h3>
    <p>
      ${portfolioResult.monthlySavingsUSD.toFixed(2)}
    </p>

    <h3>Potential Annual Savings</h3>
    <p>
      ${portfolioResult.annualSavingsUSD.toFixed(2)}
    </p>

    <h3>Workload Breakdown</h3>

    {portfolioResult.lines.map((line, index) => (
      <div key={index}>
        <h4>Workload {index + 1}</h4>

        <p>
          {line.workload.provider} — {line.workload.model}
        </p>

        <p>
          Current: $
          {line.baseline.totalMonthlyCostUSD.toFixed(2)}
        </p>

        <p>
          Optimized: $
          {line.optimization.optimizedMonthlyCostUSD.toFixed(2)}
        </p>

        <p>
          Savings: $
          {line.optimization.monthlySavingsUSD.toFixed(2)}
        </p>

        <p>
          Recommendation: {line.optimization.recommendedProvider}
          {" — "}
          {line.optimization.recommendedModel}
        </p>
      </div>
      ))}
      </section>
    )}
    </main>
  );
}
