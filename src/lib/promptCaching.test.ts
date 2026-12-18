
import { describe, it, expect } from "vitest";
import { calculatePromptCachingSavings } from "./promptCaching";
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
    repeatedPrefixPercentage: 50,
    batchEligiblePercentage: 0,
    ...overrides,
  };
}

describe("calculatePromptCachingSavings", () => {
  it("calculates the estimated cached input tokens", () => {
    const result = calculatePromptCachingSavings(makeWorkload());

    expect(result).not.toBeNull();
    expect(result!.monthlyInputTokens).toBe(200_000_000);
    expect(result!.cachedInputTokens).toBe(80_000_000);
    expect(result!.uncachedInputTokens).toBe(120_000_000);
  });

  it("uses the cached-read price for cached tokens", () => {
    const workload = makeWorkload();
    const result = calculatePromptCachingSavings(workload);
    const baseline = calculateBaselineCost(workload);

    expect(result).not.toBeNull();
    expect(baseline).not.toBeNull();

    expect(result!.optimizedMonthlyCostUSD).toBeCloseTo(
  baseline!.outputCostUSD +
  (result!.uncachedInputTokens / 1_000_000) * 8 +
  (result!.cachedInputTokens / 1_000_000) * 0.4,
  8
  );
  });

  it("saves money without changing output-token cost", () => {
  const workload = makeWorkload();
  const baseline = calculateBaselineCost(workload);
  const result = calculatePromptCachingSavings(workload);

  expect(result).not.toBeNull();
  expect(baseline).not.toBeNull();

  expect(result!.monthlySavingsUSD).toBeGreaterThan(0);
  expect(result!.optimizedMonthlyCostUSD).toBeLessThan(
    baseline!.totalMonthlyCostUSD
  );
});

  it("returns null when there is no repeated prefix", () => {
    const result = calculatePromptCachingSavings(
      makeWorkload({ repeatedPrefixPercentage: 0 })
    );

    expect(result).toBeNull();
  });

  it("does not estimate explicit caching without lifecycle inputs", () => {
    const result = calculatePromptCachingSavings(
      makeWorkload({
        provider: "Anthropic",
        model: "Claude Sonnet 5.5",
      })
    );

    expect(result).toBeNull();
  });

  it("returns null when the model has no caching prices", () => {
    const result = calculatePromptCachingSavings(
      makeWorkload({
        provider: "Mistral",
        model: "Mistral Small 4",
      })
    );

    expect(result).toBeNull();
  });

  it("rejects repeated-prefix percentages above 100", () => {
    const result = calculatePromptCachingSavings(
      makeWorkload({ repeatedPrefixPercentage: 101 })
    );

    expect(result).toBeNull();
  });
});
