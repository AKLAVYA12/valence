
import { describe, it, expect } from "vitest";
import { calculatePortfolioResults } from "./portfolioEngine";
import { calculateBaselineCost } from "./baseCost";
import { calculateOptimizedCost } from "./optimizationEngine";
import type { Workload } from "./workloadSchema";

function makeWorkload(
  overrides: Partial<Workload> = {}
): Workload {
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

describe("calculatePortfolioResults", () => {
  it("returns null for an empty workload list", () => {
    expect(calculatePortfolioResults([])).toBeNull();
  });

  it("calculates results for a single workload", () => {
    const result = calculatePortfolioResults([
      makeWorkload(),
    ]);

    expect(result).not.toBeNull();
    expect(result!.lines).toHaveLength(1);
    expect(result!.currentMonthlyCostUSD).toBeGreaterThan(0);
  });

  it("aggregates multiple workload costs correctly", () => {
    const workloads = [
      makeWorkload(),
      makeWorkload(),
    ];

    const result = calculatePortfolioResults(workloads);

    expect(result).not.toBeNull();
    expect(result!.lines).toHaveLength(2);

    const expectedBaseline = workloads.reduce(
      (total, workload) =>
        total + calculateBaselineCost(workload)!.totalMonthlyCostUSD,
      0
    );

    expect(result!.currentMonthlyCostUSD).toBeCloseTo(
      expectedBaseline
    );
  });

  it("calculates total monthly and annual savings correctly", () => {
    const result = calculatePortfolioResults([
      makeWorkload(),
      makeWorkload({
        requestsPerMonth: 50_000,
      }),
    ]);

    expect(result).not.toBeNull();

    expect(result!.monthlySavingsUSD).toBeCloseTo(
      result!.currentMonthlyCostUSD -
        result!.optimizedMonthlyCostUSD
    );

    expect(result!.annualSavingsUSD).toBeCloseTo(
      result!.monthlySavingsUSD * 12
    );
  });

  it("calculates portfolio savings percentage correctly", () => {
    const result = calculatePortfolioResults([
      makeWorkload(),
      makeWorkload({
        requestsPerMonth: 50_000,
      }),
    ]);

    expect(result).not.toBeNull();

    const expectedPercentage =
      (result!.monthlySavingsUSD /
        result!.currentMonthlyCostUSD) * 100;

    expect(result!.savingsPercentage).toBeCloseTo(
      expectedPercentage
    );
  });

  it("keeps Meterline capacity savings separate", () => {
    const result = calculatePortfolioResults([
      makeWorkload(),
      makeWorkload({
        requestsPerMonth: 50_000,
      }),
    ]);

    expect(result).not.toBeNull();

    expect(result!.meterlineMonthlySavingsUSD).toBeCloseTo(
      result!.currentMonthlyCostUSD -
        result!.meterlineMonthlyCostUSD
    );

    expect(result!.meterlineAnnualSavingsUSD).toBeCloseTo(
      result!.meterlineMonthlySavingsUSD * 12
    );
  });
});
