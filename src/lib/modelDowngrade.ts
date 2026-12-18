
import type { Workload } from "./workloadSchema";
import {
  MODEL_PRICING,
  findModelPricing,
} from "./pricing";
import {
  MODEL_TIERS,
  type QualityTier,
} from "./modelTiers";
import { calculateBaselineCost } from "./baseCost";

export type DowngradeOption = {
  provider: string;
  model: string;
  modelId: string;
  tier: QualityTier;

  currentMonthlyCostUSD: number;
  alternativeMonthlyCostUSD: number;
  monthlySavingsUSD: number;
  savingsPercentage: number;

  pricingSourceUrl: string;
  reason: string;
};

function getEligibleTiers(quality: string): QualityTier[] {
  switch (quality) {
    case "Frontier":
      return ["frontier"];

    case "Good enough":
      return ["frontier", "balanced"];

    case "Cheapest that works":
      return ["frontier", "balanced", "lightweight"];

    default:
      return [];
  }
}

export function findDowngradeOptions(
  workload: Workload
): DowngradeOption[] {
  const currentCost = calculateBaselineCost(workload);

  if (!currentCost) {
    return [];
  }

  const eligibleTiers = getEligibleTiers(workload.quality);

  if (eligibleTiers.length === 0) {
    return [];
  }

  const candidates = MODEL_TIERS.filter((entry) => {
    return (
      eligibleTiers.includes(entry.tier) &&
      entry.supportedTasks.some(
        (task) => task === workload.taskType
      ) &&
      !(
        entry.provider === currentCost.provider &&
        entry.modelId === currentCost.modelId
      )
    );
  });

  const options: DowngradeOption[] = [];

  for (const candidate of candidates) {
    const pricing = findModelPricing(
      candidate.provider,
      candidate.modelId
    );

    if (!pricing || pricing.status !== "production") {
      continue;
    }

    const alternativeCost = calculateBaselineCost({
      ...workload,
      provider: pricing.provider,
      model: pricing.model,
    });

    if (!alternativeCost) {
      continue;
    }

    const monthlySavingsUSD =
      currentCost.totalMonthlyCostUSD -
      alternativeCost.totalMonthlyCostUSD;

    // Only return actual cost reductions.
    if (monthlySavingsUSD <= 0) {
      continue;
    }

    const savingsPercentage =
      currentCost.totalMonthlyCostUSD > 0
        ? (monthlySavingsUSD /
            currentCost.totalMonthlyCostUSD) *
          100
        : 0;

    options.push({
      provider: pricing.provider,
      model: pricing.model,
      modelId: pricing.modelId,
      tier: candidate.tier,

      currentMonthlyCostUSD:
        currentCost.totalMonthlyCostUSD,

      alternativeMonthlyCostUSD:
        alternativeCost.totalMonthlyCostUSD,

      monthlySavingsUSD,
      savingsPercentage,

      pricingSourceUrl: pricing.sources.standard.url,

      reason: `This ${candidate.tier} model supports ${workload.taskType} workloads and has a lower estimated cost.`,
    });
  }

  return options.sort(
    (a, b) =>
      a.alternativeMonthlyCostUSD -
      b.alternativeMonthlyCostUSD
  );
}
