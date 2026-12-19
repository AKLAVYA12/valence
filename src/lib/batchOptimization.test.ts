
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

it("uses long-context batch rates above 272,000 input tokens", () => {
  const workload = makeWorkload({
    requestsPerMonth: 1,
    inputTokens: 272_001,
    outputTokens: 100,
    batchEligiblePercentage: 50,
  });

  const result = calculateBatchSavings(workload, "2026-12-19");
  const baseline = calculateBaselineCost(workload, "2026-12-19");

  expect(result).not.toBeNull();
  expect(baseline).not.toBeNull();

  expect(result!.pricingVariant).toBe("Long context");

  expect(result!.baselineMonthlyCostUSD).toBeCloseTo(
    baseline!.totalMonthlyCostUSD
  );

  // Half the traffic uses standard long-context rates,
  // and half uses long-context batch rates.
  const expectedInputCost =
    (136_000.5 / 1_000_000) * 16 +
    (136_000.5 / 1_000_000) * 8;

  const expectedOutputCost =
    (50 / 1_000_000) * 60 +
    (50 / 1_000_000) * 30;

  expect(result!.optimizedMonthlyCostUSD).toBeCloseTo(
    expectedInputCost + expectedOutputCost
  );
});

it("uses standard batch rates at exactly 272,000 input tokens", () => {
  const result = calculateBatchSavings(
    makeWorkload({
      requestsPerMonth: 1,
      inputTokens: 272_000,
      outputTokens: 100,
      batchEligiblePercentage: 50,
    }),
    "2026-12-19"
  );

  expect(result).not.toBeNull();
  expect(result!.pricingVariant).toBeUndefined();

  const expectedCost =
    (136_000 / 1_000_000) * 8 +
    (136_000 / 1_000_000) * 4 +
    (50 / 1_000_000) * 40 +
    (50 / 1_000_000) * 20;

  expect(result!.optimizedMonthlyCostUSD).toBeCloseTo(
    expectedCost
  );
});

it("uses future-dated Gemini pricing for batch calculations", () => {
  const workload = makeWorkload({
    provider: "Google Gemini",
    model: "Gemini 3.8 Flash",
    requestsPerMonth: 1,
    inputTokens: 1_000,
    outputTokens: 500,
    batchEligiblePercentage: 50,
  });

  const result = calculateBatchSavings(workload, "2027-01-01");

  expect(result).not.toBeNull();
  expect(result!.pricingVariant).toBe("2027 price update");

  const expectedCost =
    (500 / 1_000_000) * 1.5 +
    (500 / 1_000_000) * 0.75 +
    (250 / 1_000_000) * 7.5 +
    (250 / 1_000_000) * 3.75;

  expect(result!.optimizedMonthlyCostUSD).toBeCloseTo(
    expectedCost
  );
});
});
