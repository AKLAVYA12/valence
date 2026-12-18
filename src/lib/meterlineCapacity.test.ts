
import { describe, it, expect } from "vitest";
import {
  calculateMeterlineCapacitySavings,
  METERLINE_DISCOUNT_RATE,
} from "./meterlineCapacity";
import { calculateOptimizedCost } from "./optimizationEngine";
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
    repeatedPrefixPercentage: 50,
    batchEligiblePercentage: 50,
    ...overrides,
  };
}

describe("calculateMeterlineCapacitySavings", () => {
  it("applies the 20% discount to optimized cost", () => {
    const result = calculateMeterlineCapacitySavings(makeWorkload());

    expect(result).not.toBeNull();

    expect(result!.committedCapacityCostUSD).toBeCloseTo(
      result!.standardOptimizedCostUSD * 0.8
    );
  });

  it("calculates additional savings separately", () => {
    const result = calculateMeterlineCapacitySavings(makeWorkload());

    expect(result).not.toBeNull();

    expect(result!.additionalMonthlySavingsUSD).toBeCloseTo(
      result!.standardOptimizedCostUSD * METERLINE_DISCOUNT_RATE
    );
  });

  it("calculates additional annual savings correctly", () => {
    const result = calculateMeterlineCapacitySavings(makeWorkload());

    expect(result).not.toBeNull();

    expect(result!.additionalAnnualSavingsUSD).toBeCloseTo(
      result!.additionalMonthlySavingsUSD * 12
    );
  });

  it("calculates total savings against the original baseline", () => {
    const workload = makeWorkload();
    const optimization = calculateOptimizedCost(workload);
    const result = calculateMeterlineCapacitySavings(workload);

    expect(result).not.toBeNull();
    expect(optimization).not.toBeNull();

    expect(result!.totalMonthlySavingsUSD).toBeCloseTo(
      optimization!.currentMonthlyCostUSD -
      result!.committedCapacityCostUSD
    );
  });

  it("does not apply the discount twice", () => {
    const result = calculateMeterlineCapacitySavings(makeWorkload());

    expect(result).not.toBeNull();

    expect(result!.committedCapacityCostUSD).toBeCloseTo(
      result!.standardOptimizedCostUSD * 0.8
    );

    expect(result!.committedCapacityCostUSD).not.toBeCloseTo(
      result!.standardOptimizedCostUSD * 0.8 * 0.8
    );
  });

  it("returns null for an unknown current model", () => {
    const result = calculateMeterlineCapacitySavings(
      makeWorkload({ model: "unknown-model" })
    );

    expect(result).toBeNull();
  });

  it("reports the discount percentage", () => {
    const result = calculateMeterlineCapacitySavings(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.discountPercentage).toBe(20);
  });
});
