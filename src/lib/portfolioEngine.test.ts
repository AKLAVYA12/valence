
import { describe, it, expect } from "vitest";
import { calculatePortfolioResults } from "./portfolioEngine";
import { calculateBaselineCost } from "./baseCost";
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

it("applies the same future pricing date across multiple workloads", () => {
  const pricingDate = "2027-01-12";

  const workloads = [
    makeWorkload({
      provider: "Google Gemini",
      model: "Gemini 3.8 Flash",
      requestsPerMonth: 1_000,
      inputTokens: 1_000,
      outputTokens: 500,
    }),
    makeWorkload({
      provider: "Google Gemini",
      model: "Gemini 4 Carbon",
      requestsPerMonth: 1_000,
      inputTokens: 1_000,
      outputTokens: 500,
    }),
  ];

  const result = calculatePortfolioResults(
    workloads,
    pricingDate
  );

  expect(result).not.toBeNull();
  expect(result!.lines).toHaveLength(2);

  // Both workloads must use their applicable future pricing variants.
  expect(result!.lines[0]!.baseline.pricingVariant).toBe(
    "2027 price update"
  );

  expect(result!.lines[1]!.baseline.pricingVariant).toBe(
    "Gemini 4 caching update"
  );

  // Optimization must use the same baseline pricing.
  for (const line of result!.lines) {
    expect(line.optimization.currentMonthlyCostUSD).toBeCloseTo(
      line.baseline.totalMonthlyCostUSD
    );
  }

  // Expected: $5.25 + $14.00.
  expect(result!.currentMonthlyCostUSD).toBeCloseTo(19.25);
});
});
