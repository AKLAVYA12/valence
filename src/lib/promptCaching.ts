
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";
import { calculateBaselineCost } from "./baseCost";

// Modelling assumption, not a guaranteed provider cache-hit rate.
export const ASSUMED_CACHE_HIT_RATE = 0.8;

export type PromptCachingResult = {
  provider: string;
  model: string;
  monthlyInputTokens: number;
  cachedInputTokens: number;
  uncachedInputTokens: number;
  cacheHitRateAssumption: number;
  baselineMonthlyCostUSD: number;
  optimizedMonthlyCostUSD: number;
  monthlySavingsUSD: number;
  savingsPercentage: number;
  pricingSourceUrl: string;
  pricingVariant?: string;
  reason: string;
};

export function calculatePromptCachingSavings(
  workload: Workload,
  pricingDate: string = new Date().toISOString().slice(0, 10)
): PromptCachingResult | null {
  const baseline = calculateBaselineCost(workload, pricingDate);

  if (!baseline) return null;

  const pricing = findModelPricing(
    workload.provider,
    workload.model
  );

  if (!pricing) return null;

  // Resolve the same pricing variant used by baseline calculations.
  const resolvedPricing = resolveModelPricing(
    pricing,
    workload.inputTokens,
    pricingDate
  );

  const caching = resolvedPricing.caching;

  if (!caching || caching.mode !== "implicit") {
    return null;
  }

  // Explicit caching needs cache-write and lifecycle assumptions
  // that the current workload form does not collect.
  const repeatedPercentage = workload.repeatedPrefixPercentage;

  if (
    !Number.isFinite(repeatedPercentage) ||
    repeatedPercentage <= 0 ||
    repeatedPercentage > 100
  ) {
    return null;
  }

  const cachedReadRate = caching.readInputPerMillion;

  if (
    cachedReadRate === undefined ||
    !Number.isFinite(cachedReadRate) ||
    cachedReadRate < 0 ||
    cachedReadRate >= resolvedPricing.standard.inputPerMillion
  ) {
    return null;
  }

  const eligibleRepeatedTokens =
    baseline.monthlyInputTokens * (repeatedPercentage / 100);

  const cachedInputTokens =
    eligibleRepeatedTokens * ASSUMED_CACHE_HIT_RATE;

  const uncachedInputTokens =
    baseline.monthlyInputTokens - cachedInputTokens;

  const uncachedInputCostUSD =
    (uncachedInputTokens / 1_000_000) *
    resolvedPricing.standard.inputPerMillion;

  const cachedInputCostUSD =
    (cachedInputTokens / 1_000_000) * cachedReadRate;

  // Output cost is unchanged by prompt caching.
  const optimizedMonthlyCostUSD =
    uncachedInputCostUSD +
    cachedInputCostUSD +
    baseline.outputCostUSD;

  const monthlySavingsUSD =
    baseline.totalMonthlyCostUSD - optimizedMonthlyCostUSD;

  const savingsPercentage =
    baseline.totalMonthlyCostUSD > 0
      ? (monthlySavingsUSD / baseline.totalMonthlyCostUSD) * 100
      : 0;

  return {
    provider: pricing.provider,
    model: pricing.model,
    monthlyInputTokens: baseline.monthlyInputTokens,
    cachedInputTokens,
    uncachedInputTokens,
    cacheHitRateAssumption: ASSUMED_CACHE_HIT_RATE,
    baselineMonthlyCostUSD: baseline.totalMonthlyCostUSD,
    optimizedMonthlyCostUSD,
    monthlySavingsUSD,
    savingsPercentage,
    pricingSourceUrl:
      pricing.sources.caching?.url ?? pricing.sources.standard.url,
    pricingVariant: resolvedPricing.variantLabel,
    reason:
      "Estimated savings from implicit prompt caching. Assumes 80% of repeated-prefix tokens are cache hits; actual results depend on provider caching behavior.",
  };
}
