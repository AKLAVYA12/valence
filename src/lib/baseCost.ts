
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";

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
  pricingVariant?: string;
};

/**
 * Calculates estimated monthly workload cost using
 * the applicable standard pricing rates.
 *
 * Caching and batch discounts remain separate
 * optimization levers.
 *
 * pricingDate is injectable to make date-based
 * pricing calculations deterministic in tests.
 */
export function calculateBaselineCost(
  workload: Workload,
  pricingDate: string = new Date().toISOString().slice(0, 10)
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
    throw new Error(
      "Workload values must be finite and non-negative."
    );
  }

  const resolvedPricing = resolveModelPricing(
    pricing,
    workload.inputTokens,
    pricingDate
  );

  const monthlyInputTokens =
    workload.requestsPerMonth * workload.inputTokens;

  const monthlyOutputTokens =
    workload.requestsPerMonth * workload.outputTokens;

  const inputCostUSD =
    (monthlyInputTokens / 1_000_000) *
    resolvedPricing.standard.inputPerMillion;

  const outputCostUSD =
    (monthlyOutputTokens / 1_000_000) *
    resolvedPricing.standard.outputPerMillion;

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
    pricingVariant: resolvedPricing.variantLabel,
  };
}
