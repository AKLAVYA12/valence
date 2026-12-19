import { describe, expect, it } from "vitest";
import { workloadExtractionSchema } from "./workloadExtractionSchema";

const validExtraction = {
  workload: {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requestsPerMonth: 10_000,
    inputTokens: 1_000,
    outputTokens: 500,
    taskType: "Chat",
    quality: "Good enough",
    repeatedPrefixPercentage: 20,
    batchEligiblePercentage: 10,
  },
  inferredFields: ["outputTokens"],
};

describe("workloadExtractionSchema", () => {
  it("accepts a valid extracted workload and inferred-field list", () => {
    expect(workloadExtractionSchema.safeParse(validExtraction).success).toBe(true);
  });

  it("rejects extraction output with an invalid inferred field", () => {
    const invalid = {
      ...validExtraction,
      inferredFields: ["madeUpField"],
    };
    expect(workloadExtractionSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects task and quality values outside the form options", () => {
    const invalidTask = {
      ...validExtraction,
      workload: { ...validExtraction.workload, taskType: "custom task" },
    };
    expect(workloadExtractionSchema.safeParse(invalidTask).success).toBe(false);
  });
});
