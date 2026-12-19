"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { MODEL_PRICING } from "@/lib/pricing";
import { workloadsSchema, type Workload } from "@/lib/workloadSchema";

type WorkloadFormProps = {
  extractedWorkload: Workload | null;
  inferredFields: string[];
  onWorkloadsSubmit: (workloads: Workload[]) => void;
};

const PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
] as const;

const TASKS = [
  "Chat",
  "Classification/Extraction",
  "Summarization",
  "Code",
  "RAG/Q&A",
  "Agentic/Multi-step",
] as const;

const initialWorkload: Workload = {
  provider: "OpenAI",
  model: "GPT-6.3 Astra",
  requestsPerMonth: 0,
  inputTokens: 0,
  outputTokens: 0,
  taskType: "Chat",
  quality: "Good enough",
  repeatedPrefixPercentage: 0,
  batchEligiblePercentage: 0,
};

export default function WorkloadForm({
  extractedWorkload,
  inferredFields,
  onWorkloadsSubmit,
}: WorkloadFormProps) {
  const [workloads, setWorkloads] = useState<Workload[]>([{ ...initialWorkload }]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("valence-workloads");
      if (saved) {
        const parsed = workloadsSchema.safeParse(JSON.parse(saved));
        if (parsed.success) {
          // Restore only data that still matches the workload schema.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWorkloads(parsed.data);
        }
      }
    } catch {
      localStorage.removeItem("valence-workloads");
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("valence-workloads", JSON.stringify(workloads));
  }, [workloads, isLoaded]);

  useEffect(() => {
    if (!extractedWorkload) return;
    // AI output is placed in the editable form; calculation waits for submit.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWorkloads((current) => {
      const next = [...current];
      next[0] = { ...extractedWorkload };
      return next;
    });
  }, [extractedWorkload]);

  function changeField(
    index: number,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setWorkloads((current) => current.map((workload, row) => {
      if (row !== index) return workload;
      if (name === "provider") {
        const nextModel = MODEL_PRICING.find(
          (pricing) => pricing.provider === value && pricing.status !== "deprecated"
        );
        return { ...workload, provider: value, model: nextModel?.model ?? "" };
      }
      const numericField = [
        "requestsPerMonth", "inputTokens", "outputTokens",
        "repeatedPrefixPercentage", "batchEligiblePercentage",
      ].includes(name);
      return { ...workload, [name]: numericField ? Number(value) : value };
    }));
    setErrors([]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = workloadsSchema.safeParse(workloads);
    if (!result.success) {
      setErrors([...new Set(result.error.issues.map((issue) => issue.message))]);
      return;
    }
    setErrors([]);
    onWorkloadsSubmit(result.data);
  }

  function clearAll() {
    const fresh = [{ ...initialWorkload }];
    setWorkloads(fresh);
    setErrors([]);
    localStorage.setItem("valence-workloads", JSON.stringify(fresh));
  }

  return (
    <form className="workload-form" onSubmit={submit}>
      {workloads.map((workload, index) => {
        const availableModels = MODEL_PRICING.filter(
          (pricing) => pricing.provider === workload.provider && pricing.status !== "deprecated"
        );
        return (
          <section className="workload-card" key={index} aria-labelledby={`workload-${index}`}>
            <h3 id={`workload-${index}`}>Workload {index + 1}</h3>
            <div className="form-grid">
              {field("provider", "Provider", inferredFields, (
                <select name="provider" value={workload.provider} onChange={(event) => changeField(index, event)}>
                  {!PROVIDERS.includes(workload.provider as typeof PROVIDERS[number]) && <option value={workload.provider}>{workload.provider} · choose a supported provider</option>}
                  {PROVIDERS.map((provider) => <option key={provider}>{provider}</option>)}
                </select>
              ))}
              {field("model", "Model", inferredFields, (
                <select name="model" value={workload.model} onChange={(event) => changeField(index, event)}>
                  <option value="">Choose a model</option>
                  {workload.model && !availableModels.some((model) => model.model === workload.model) && <option value={workload.model}>Unrecognized: {workload.model} · choose a listed model</option>}
                  {availableModels.map((model) => <option key={model.modelId} value={model.model}>{model.model}{model.status === "preview" ? " · Preview" : ""}</option>)}
                </select>
              ))}
              {field("requestsPerMonth", "Requests per month", inferredFields, numberInput(workload, "requestsPerMonth", index, changeField))}
              {field("inputTokens", "Average input tokens per request", inferredFields, numberInput(workload, "inputTokens", index, changeField))}
              {field("outputTokens", "Average output tokens per request", inferredFields, numberInput(workload, "outputTokens", index, changeField))}
              {field("taskType", "Task type", inferredFields, (
                <select name="taskType" value={workload.taskType} onChange={(event) => changeField(index, event)}>
                  {TASKS.map((task) => <option key={task}>{task}</option>)}
                </select>
              ))}
              {field("quality", "Quality requirement", inferredFields, (
                <select name="quality" value={workload.quality} onChange={(event) => changeField(index, event)}>
                  <option value="Frontier">Must stay frontier</option>
                  <option value="Good enough">Good enough is fine</option>
                  <option value="Cheapest that works">Cheapest that works</option>
                </select>
              ))}
              {field("repeatedPrefixPercentage", "Repeated prefix input (%)", inferredFields, numberInput(workload, "repeatedPrefixPercentage", index, changeField, 100))}
              {field("batchEligiblePercentage", "Requests that can wait up to 24 hours (%)", inferredFields, numberInput(workload, "batchEligiblePercentage", index, changeField, 100))}
            </div>
            {workloads.length > 1 && (
              <button className="secondary-button" type="button" onClick={() => setWorkloads((current) => current.filter((_, row) => row !== index))}>
                Remove workload
              </button>
            )}
          </section>
        );
      })}

      {errors.length > 0 && (
        <div className="error-message" role="alert">
          <strong>Please review these fields:</strong>
          <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}
      <div className="form-actions">
        <button className="secondary-button" type="button" onClick={() => setWorkloads((current) => [...current, { ...initialWorkload }])}>Add workload</button>
        <button type="submit">Calculate my costs</button>
        <button className="secondary-button" type="button" onClick={clearAll}>Reset form</button>
      </div>
    </form>
  );
}

function field(
  name: string,
  label: string,
  inferredFields: string[],
  control: ReactNode
) {
  const inferred = inferredFields.includes(name);
  return (
    <div className={`field ${inferred ? "field-inferred" : ""}`} key={name}>
      <label>{label}{inferred ? " · inferred" : ""}{control}</label>
    </div>
  );
}

function numberInput(
  workload: Workload,
  name: "requestsPerMonth" | "inputTokens" | "outputTokens" | "repeatedPrefixPercentage" | "batchEligiblePercentage",
  index: number,
  changeField: (index: number, event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void,
  max?: number
) {
  return (
    <input
      type="number"
      min="0"
      max={max}
      step={name === "requestsPerMonth" || name === "inputTokens" || name === "outputTokens" ? 1 : "any"}
      name={name}
      value={workload[name]}
      onChange={(event) => changeField(index, event)}
    />
  );
}
