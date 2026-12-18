
import { describe, it, expect } from "vitest";
import { calculateBatchSavings } from "./batchOptimization";
import { calculateBaselineCost } from "./baseCost";
import type { Workload } from "./workloadSchema";

function makeWorkload(overrides: Partial<Workload> = {}): Workload {
  return {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 500,
    taskType: "Chat",
    quality: "Good enough",
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 50,
    ...overrides,
  };
}

describe("calculateBatchSavings", () => {
  it("splits eligible and standard input tokens correctly", () => {
    const result = calculateBatchSavings(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.eligibleInputTokens).toBe(100_000_000);
    expect(result!.standardInputTokens).toBe(100_000_000);
  });

  it("splits eligible and standard output tokens correctly", () => {
    const result = calculateBatchSavings(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.eligibleOutputTokens).toBe(25_000_000);
    expect(result!.standardOutputTokens).toBe(25_000_000);
  });

  it("uses published batch rates for eligible traffic", () => {
    const result = calculateBatchSavings(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.optimizedMonthlyCostUSD).toBeLessThan(
      result!.baselineMonthlyCostUSD
    );
  });

  it("returns null when no requests are batch-eligible", () => {
    const result = calculateBatchSavings(
      makeWorkload({ batchEligiblePercentage: 0 })
    );

    expect(result).toBeNull();
  });

  it("returns null when the model has no batch pricing", () => {
    const result = calculateBatchSavings(
      makeWorkload({
        provider: "DeepSeek",
        model: "DeepSeek V4.1 Flash",
      })
    );

    expect(result).toBeNull();
  });

  it("returns null when eligibility exceeds 100%", () => {
    const result = calculateBatchSavings(
      makeWorkload({ batchEligiblePercentage: 101 })
    );

    expect(result).toBeNull();
  });

  it("does not change total token volume", () => {
    const result = calculateBatchSavings(makeWorkload());

    expect(result).not.toBeNull();

    expect(
      result!.eligibleInputTokens + result!.standardInputTokens
    ).toBe(200_000_000);

    expect(
      result!.eligibleOutputTokens + result!.standardOutputTokens
    ).toBe(50_000_000);
  });

  it("returns null for an unknown current model", () => {
    const result = calculateBatchSavings(
      makeWorkload({ model: "unknown-model" })
    );

    expect(result).toBeNull();
  });
});
