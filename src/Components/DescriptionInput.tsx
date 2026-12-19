
"use client";

import { useState } from "react";
import type { Workload } from "@/lib/workloadSchema";

type DescriptionInputProps = {
  onExtract: (
    workload: Workload,
    inferredFields: string[]
  ) => void;
};

export default function DescriptionInput({
  onExtract,
}: DescriptionInputProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!description.trim()) {
      setError("Please describe your AI workload.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/extract-workload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      onExtract(data.workload, data.inferredFields || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="description-card">
      <h2>Describe your AI workload</h2>

      <p>
        Tell us how your application uses AI.
        VALENCE will extract the workload information.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="workload-description">Plain-English workload description</label>
        <textarea
          id="workload-description"
          value={description}
          maxLength={5000}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Example: We use GPT-4o for 100,000 customer support requests per month..."
          rows={6}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Extract Workload"}
        </button>
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
    </div>
  );
}
