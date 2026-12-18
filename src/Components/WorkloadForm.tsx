
"use client";

import { useState,useEffect } from "react";
import { workloadsSchema } from "@/lib/workloadSchema";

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

type WorkloadFormProps = {
  extractedWorkload: Workload | null;
  inferredFields: string[];
  onWorkloadsSubmit: (workloads: Workload[]) => void;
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

  export default function WorkloadForm({
    extractedWorkload,
    inferredFields,
    onWorkloadsSubmit,
  }: WorkloadFormProps) {
  const [workloads, setWorkloads] = useState<Workload[]>([
    { ...initialWorkload },
  ]);

  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState("");
  const [isLoaded,setIsLoaded] = useState(false);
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

    setErrors([]);
    setSuccess("");
  }
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "valence-workloads",
        JSON.stringify(workloads)
      );
    }
  }, [workloads, isLoaded]);

  useEffect(()=>{
     const savedWorkloads = localStorage.getItem("valence-workloads");

  if (savedWorkloads) {
    try {
      const parsedWorkloads = JSON.parse(savedWorkloads);

      if (Array.isArray(parsedWorkloads)) {
        // We need to restore data loaded from LocalStorage.
       // eslint-disable-next-line react-hooks/set-state-in-effect
        setWorkloads(parsedWorkloads as Workload[]);
      }
    } catch (error) {
      console.log("Error loading workloads:", error);
    }
  }
  setIsLoaded(true);
  },[]);

  useEffect(() => {
  if (!extractedWorkload) return;

  // eslint-disable-next-line react-hooks/set-state-in-effect
  setWorkloads((currentWorkloads) => {
    const updatedWorkloads = [...currentWorkloads];
    updatedWorkloads[0] = { ...extractedWorkload };
    return updatedWorkloads;
  });
  }, [extractedWorkload]);

  function addWorkload() {
    setWorkloads((prev) => [...prev, { ...initialWorkload }]);
    setErrors([]);
    setSuccess("");
  }

  function removeWorkload(index: number) {
    if (workloads.length === 1) return;

    setWorkloads((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setErrors([]);
    setSuccess("");
  }

  function ClearAll() {
     localStorage.removeItem("valence-workloads");
     setWorkloads([initialWorkload]);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = workloadsSchema.safeParse(workloads);

    if (!result.success) {
      const errorMessages = result.error.issues.map(
        (issue) => issue.message
      );

      setErrors(errorMessages);
      setSuccess("");
      return;
    }

    setErrors([]);
    setSuccess("All workloads are valid!");

    onWorkloadsSubmit(result.data);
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
      <button type="button" onClick={ClearAll}>Clear all</button>

      {errors.length > 0 && (
        <div>
          <h3>Please fix these errors:</h3>
          <ul>
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {success && <p>{success}</p>}
    </form>
  );
}
