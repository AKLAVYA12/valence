
"use client";

import { useState } from "react";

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

const initialWorkload: Workload = {
  provider: "OpenAI",
  model: "",
  requestsPerMonth: 0,
  inputTokens: 0,
  outputTokens: 0,
  taskType: "Chat",
  quality: "Frontier",
  repeatedPrefixPercentage: 0,
  batchEligiblePercentage: 0,
};

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    { ...initialWorkload },
  ]);

  function handleChange(
    index: number,
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;

    setWorkloads((prev) =>
      prev.map((workload, i) =>
        i === index
          ? {
              ...workload,
              [name]:
                name === "requestsPerMonth" ||
                name === "inputTokens" ||
                name === "outputTokens" ||
                name === "repeatedPrefixPercentage" ||
                name === "batchEligiblePercentage"
                  ? Number(value)
                  : value,
            }
          : workload
      )
    );
  }

  function addWorkload() {
    setWorkloads((prev) => [...prev, { ...initialWorkload }]);
  }

  function removeWorkload(index: number) {
    if (workloads.length === 1) return;

    setWorkloads((prev) =>
      prev.filter((_, i) => i !== index)
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("All workloads:", workloads);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>LLM Workload Details</h2>

      {workloads.map((workload, index) => (
        <section key={index}>
          <h3>Workload {index + 1}</h3>

          <label>Provider</label>
          <select
            name="provider"
            value={workload.provider}
            onChange={(e) => handleChange(index, e)}
          >
            {[
              "OpenAI",
              "Anthropic",
              "Google Gemini",
              "Mistral",
              "DeepSeek",
              "Groq",
            ].map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>

          <label>Model Name</label>
          <input
            name="model"
            value={workload.model}
            onChange={(e) => handleChange(index, e)}
            placeholder="e.g. GPT-4.1"
          />

          <label>Requests per Month</label>
          <input
            type="number"
            min="0"
            name="requestsPerMonth"
            value={workload.requestsPerMonth}
            onChange={(e) => handleChange(index, e)}
          />

          <label>Average Input Tokens per Request</label>
          <input
            type="number"
            min="0"
            name="inputTokens"
            value={workload.inputTokens}
            onChange={(e) => handleChange(index, e)}
          />

          <label>Average Output Tokens per Request</label>
          <input
            type="number"
            min="0"
            name="outputTokens"
            value={workload.outputTokens}
            onChange={(e) => handleChange(index, e)}
          />

          <label>Task Type</label>
          <select
            name="taskType"
            value={workload.taskType}
            onChange={(e) => handleChange(index, e)}
          >
            {[
              "Chat",
              "Classification/Extraction",
              "Summarization",
              "Code",
              "RAG/Q&A",
              "Agentic/Multi-step",
            ].map((task) => (
              <option key={task} value={task}>
                {task}
              </option>
            ))}
          </select>

          <label>Quality Requirement</label>
          <select
            name="quality"
            value={workload.quality}
            onChange={(e) => handleChange(index, e)}
          >
            {["Frontier", "Good enough", "Cheapest that works"].map(
              (quality) => (
                <option key={quality} value={quality}>
                  {quality}
                </option>
              )
            )}
          </select>

          <label>Repeated Prefix Input Tokens (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            name="repeatedPrefixPercentage"
            value={workload.repeatedPrefixPercentage}
            onChange={(e) => handleChange(index, e)}
          />

          <label>Requests That Can Wait 24 Hours (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            name="batchEligiblePercentage"
            value={workload.batchEligiblePercentage}
            onChange={(e) => handleChange(index, e)}
          />

          <button
            type="button"
            onClick={() => removeWorkload(index)}
            disabled={workloads.length === 1}
          >
            Remove Workload
          </button>

          <hr />
        </section>
      ))}

      <button type="button" onClick={addWorkload}>
        Add Workload
      </button>

      <button type="submit">
        Submit All Workloads
      </button>
    </form>
  );
}
