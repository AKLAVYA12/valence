
import type { Workload } from "./workloadSchema";
import { findModelPricing } from "./pricing";
export type BaselineCostResult = {
  provider: string;
  model: string;
  modelId: string;

  requestsPerMonth: number;

  monthlyInputTokens: number;
  monthlyOutputTokens: number;

  inputCostUSD: number;
  outputCostUSD: number;

  totalMonthlyCostUSD: number;

  pricingSourceUrl: string;
  pricingCheckedAt: string;
};

/**
 * Calculates the estimated monthly cost of a workload
 * using the model's standard input and output rates.
 *
 * Caching and batch discounts are intentionally excluded.
 * They will be calculated as separate optimization levers.
 *
 * Returns null when no verified pricing entry is available.
 */
export function calculateBaselineCost(
  workload: Workload
): BaselineCostResult | null {
  const pricing = findModelPricing(
    workload.provider,
    workload.model
  );

  if (!pricing) {
    return null;
  }

  const values = [
    workload.requestsPerMonth,
    workload.inputTokens,
    workload.outputTokens,
  ];

  if (
    values.some(
      (value) => !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error("Workload values must be finite and non-negative.");
  }

  // Total monthly token usage
  const monthlyInputTokens =
    workload.requestsPerMonth * workload.inputTokens;

  const monthlyOutputTokens =
    workload.requestsPerMonth * workload.outputTokens;

  // Convert tokens into millions
  const inputMillions = monthlyInputTokens / 1_000_000;
  const outputMillions = monthlyOutputTokens / 1_000_000;

  // Calculate costs using standard published pricing
  const inputCostUSD =
    inputMillions * pricing.standard.inputPerMillion;

  const outputCostUSD =
    outputMillions * pricing.standard.outputPerMillion;

  const totalMonthlyCostUSD =
    inputCostUSD + outputCostUSD;

  return {
    provider: pricing.provider,
    model: pricing.model,
    modelId: pricing.modelId,

    requestsPerMonth: workload.requestsPerMonth,

    monthlyInputTokens,
    monthlyOutputTokens,

    inputCostUSD,
    outputCostUSD,

    totalMonthlyCostUSD,

    pricingSourceUrl: pricing.sources.standard.url,
    pricingCheckedAt: pricing.sources.standard.checkedAt,
  };
}
