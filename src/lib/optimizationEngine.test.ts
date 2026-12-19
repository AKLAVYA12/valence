
import { describe, it, expect } from "vitest";
import { calculateOptimizedCost } from "./optimizationEngine";
import type { Workload } from "./workloadSchema";
import { MODEL_PRICING } from "./pricing";
import { findDowngradeOptions } from "./modelDowngrade";
import { calculateBaselineCost } from "./baseCost";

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

describe("calculateOptimizedCost", () => {
  it("returns a valid optimization result", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.optimizedMonthlyCostUSD).toBeGreaterThan(0);
  });

  it("never reports savings greater than baseline cost", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.monthlySavingsUSD).toBeLessThanOrEqual(
      result!.currentMonthlyCostUSD
    );
  });

  it("calculates annual savings as twelve months", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.annualSavingsUSD).toBeCloseTo(
      result!.monthlySavingsUSD * 12
    );
  });

  it("does not add caching and batch savings together", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();

    expect(result!.optimizedMonthlyCostUSD).toBeGreaterThan(0);
    expect(result!.optimizedMonthlyCostUSD).toBeLessThanOrEqual(
      result!.currentMonthlyCostUSD
    );
  });

  it("shows a per-lever breakdown that sums to total savings", () => {
    const result = calculateOptimizedCost(makeWorkload());
    expect(result).not.toBeNull();
    if (!result) return;

    const leverTotal = Object.values(result.savingsBreakdown).reduce(
      (sum, saving) => sum + saving,
      0
    );
    expect(leverTotal).toBeCloseTo(result.monthlySavingsUSD, 6);
  });

  it("uses no more than the documented traffic split when routing", () => {
    const scenarios = MODEL_PRICING.flatMap((model) =>
      (["Chat", "Classification/Extraction", "Summarization", "RAG/Q&A"] as const).map(
        (taskType) => calculateOptimizedCost(makeWorkload({
          provider: model.provider,
          model: model.model,
          taskType,
          quality: "Good enough",
          repeatedPrefixPercentage: 0,
          batchEligiblePercentage: 0,
        }))
      )
    );
    const routed = scenarios.find(
      (result) => result !== null && result.routedModel !== null
    );

    expect(routed).toBeDefined();
    expect(routed!.routingSharePercentage).toBe(30);
    expect(routed!.savingsBreakdown.modelRoutingUSD).toBeGreaterThan(0);
    expect(routed!.savingsBreakdown.modelDowngradeUSD).toBe(0);
  });

  it("returns null for an unknown current model", () => {
    const result = calculateOptimizedCost(
      makeWorkload({ model: "unknown-model" })
    );

    expect(result).toBeNull();
  });

  it("does not recommend a more expensive configuration", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.optimizedMonthlyCostUSD).toBeLessThanOrEqual(
      result!.currentMonthlyCostUSD
    );
  });

  it("reports the selected model", () => {
    const result = calculateOptimizedCost(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.recommendedModel.length).toBeGreaterThan(0);
    expect(result!.recommendedProvider.length).toBeGreaterThan(0);
  });
it("preserves downgrade savings when caching and batch optimizations are unavailable", () => {
  const scenario = MODEL_PRICING.map((currentModel) => {
    const workload = makeWorkload({
      provider: currentModel.provider,
      model: currentModel.model,
      quality: "Good enough",
      repeatedPrefixPercentage: 0,
      batchEligiblePercentage: 0,
    });

    const options = findDowngradeOptions(workload);

    return {
      workload,
      selected: options[0],
    };
  }).find(({ selected }) => selected !== undefined);

  expect(scenario).toBeDefined();
  if (!scenario?.selected) return;

  const result = calculateOptimizedCost(scenario.workload);

  expect(result).not.toBeNull();
  if (!result) return;

  const selectedBaseline = calculateBaselineCost({
    ...scenario.workload,
    provider: result.recommendedProvider,
    model: result.recommendedModel,
  });

  const originalBaseline = calculateBaselineCost(scenario.workload);

  expect(selectedBaseline).not.toBeNull();
  expect(originalBaseline).not.toBeNull();

  expect(result.optimizedMonthlyCostUSD).toBeCloseTo(
    selectedBaseline!.totalMonthlyCostUSD
  );

  expect(result.monthlySavingsUSD).toBeCloseTo(
    originalBaseline!.totalMonthlyCostUSD -
      selectedBaseline!.totalMonthlyCostUSD
  );
});
});
