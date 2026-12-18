
"use client";

import { useState } from "react";
import DescriptionInput from "@/Components/DescriptionInput";
import WorkloadForm from "@/Components/WorkloadForm";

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

  const [inferredFields, setInferredFields] =
    useState<string[]>([]);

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
      />
    </main>
  );
}
