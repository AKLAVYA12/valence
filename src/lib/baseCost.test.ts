
import { describe, it, expect } from "vitest";
import { calculateBaselineCost } from "./baseCost";
import { MODEL_PRICING } from "./pricing";
import type { Workload } from "./workloadSchema";

// Use a catalogue entry as a test fixture.
// These tests verify calculation logic, not price accuracy.
const samplePricing = MODEL_PRICING[0]!;

function makeWorkload(
  overrides: Partial<Workload> = {}
): Workload {
  return {
    provider: samplePricing.provider,
    model: samplePricing.model,
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 500,
    taskType: "Chat",
    quality: "Good enough",
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 0,
    ...overrides,
  };
}

describe("calculateBaselineCost", () => {
  it("should calculate monthly token usage", () => {
    const result = calculateBaselineCost(makeWorkload());

    expect(result?.monthlyInputTokens).toBe(200_000_000);
    expect(result?.monthlyOutputTokens).toBe(50_000_000);
  });

  it("should calculate input token cost correctly", () => {
    const result = calculateBaselineCost(makeWorkload());

    const expected =
      (200_000_000 / 1_000_000) *
      samplePricing.standard.inputPerMillion;

    expect(result?.inputCostUSD).toBeCloseTo(expected);
  });

  it("should calculate output token cost correctly", () => {
    const result = calculateBaselineCost(makeWorkload());

    const expected =
      (50_000_000 / 1_000_000) *
      samplePricing.standard.outputPerMillion;

    expect(result?.outputCostUSD).toBeCloseTo(expected);
  });

  it("should calculate total monthly cost correctly", () => {
    const result = calculateBaselineCost(makeWorkload());

    expect(result?.totalMonthlyCostUSD).toBeCloseTo(
      result!.inputCostUSD + result!.outputCostUSD
    );
  });

  it("should return null for an unknown model", () => {
    const result = calculateBaselineCost(
      makeWorkload({
        model: "unknown-model",
      })
    );

    expect(result).toBeNull();
  });

  it("should reject negative token values", () => {
    expect(() =>
      calculateBaselineCost(
        makeWorkload({ inputTokens: -100 })
      )
    ).toThrow();
  });

  it("should reject infinite request volumes", () => {
    expect(() =>
      calculateBaselineCost(
        makeWorkload({ requestsPerMonth: Infinity })
      )
    ).toThrow();
  });
});
