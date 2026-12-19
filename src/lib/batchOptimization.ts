
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";
import { calculateBaselineCost } from "./baseCost";

export type BatchOptimizationResult = {
  provider: string;
  model: string;
  batchEligiblePercentage: number;

  eligibleInputTokens: number;
  eligibleOutputTokens: number;

  standardInputTokens: number;
  standardOutputTokens: number;

  baselineMonthlyCostUSD: number;
  optimizedMonthlyCostUSD: number;

  monthlySavingsUSD: number;
  savingsPercentage: number;

  pricingSourceUrl: string;
  pricingVariant?: string;
  reason: string;
};

export function calculateBatchSavings(
  workload: Workload,
  pricingDate: string = new Date().toISOString().slice(0, 10)
): BatchOptimizationResult | null {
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

  const batchRates = resolvedPricing.batch;

  if (!batchRates) return null;

  const eligiblePercentage = workload.batchEligiblePercentage;

  if (
    !Number.isFinite(eligiblePercentage) ||
    eligiblePercentage <= 0 ||
    eligiblePercentage > 100
  ) {
    return null;
  }

  const eligibleShare = eligiblePercentage / 100;
  const standardShare = 1 - eligibleShare;

  const eligibleInputTokens =
    baseline.monthlyInputTokens * eligibleShare;

  const eligibleOutputTokens =
    baseline.monthlyOutputTokens * eligibleShare;

  const standardInputTokens =
    baseline.monthlyInputTokens * standardShare;

  const standardOutputTokens =
    baseline.monthlyOutputTokens * standardShare;

  const standardInputCost =
    (standardInputTokens / 1_000_000) *
    resolvedPricing.standard.inputPerMillion;

  const standardOutputCost =
    (standardOutputTokens / 1_000_000) *
    resolvedPricing.standard.outputPerMillion;

  const batchInputCost =
    (eligibleInputTokens / 1_000_000) *
    batchRates.inputPerMillion;

  const batchOutputCost =
    (eligibleOutputTokens / 1_000_000) *
    batchRates.outputPerMillion;

  const optimizedMonthlyCostUSD =
    standardInputCost +
    standardOutputCost +
    batchInputCost +
    batchOutputCost;

  const monthlySavingsUSD =
    baseline.totalMonthlyCostUSD - optimizedMonthlyCostUSD;

  const savingsPercentage =
    baseline.totalMonthlyCostUSD > 0
      ? (monthlySavingsUSD / baseline.totalMonthlyCostUSD) * 100
      : 0;

  return {
    provider: pricing.provider,
    model: pricing.model,

    batchEligiblePercentage: eligiblePercentage,

    eligibleInputTokens,
    eligibleOutputTokens,

    standardInputTokens,
    standardOutputTokens,

    baselineMonthlyCostUSD: baseline.totalMonthlyCostUSD,
    optimizedMonthlyCostUSD,

    monthlySavingsUSD,
    savingsPercentage,

    pricingSourceUrl:
      pricing.sources.batch?.url ?? pricing.sources.standard.url,

    pricingVariant: resolvedPricing.variantLabel,

    reason:
      `${eligiblePercentage}% of requests are assumed batch-eligible. ` +
      "Eligible traffic uses applicable published batch rates; remaining traffic uses applicable standard rates.",
  };
}
