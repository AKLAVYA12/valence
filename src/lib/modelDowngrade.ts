
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
} from "./pricing";
import {
  MODEL_TIERS,
  type QualityTier,
  type ClassificationConfidence,
  type TaskType,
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
  qualityTradeOff: string;
  evidenceUrl: string;
  confidence: ClassificationConfidence;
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
  workload: Workload,
  pricingDate: string = new Date().toISOString().slice(0, 10)
): DowngradeOption[] {
  const currentCost = calculateBaselineCost(workload, pricingDate);

  if (!currentCost) {
    return [];
  }

  const eligibleTiers = getEligibleTiers(workload.quality);

  if (eligibleTiers.length === 0) {
    return [];
  }

  const candidates = MODEL_TIERS.filter((entry) => {
    const taskClassification = entry.taskClassifications?.[
      workload.taskType as TaskType
    ];

    return (
      taskClassification !== undefined &&
      eligibleTiers.includes(taskClassification.tier) &&
      !(
        entry.provider === currentCost.provider &&
        entry.modelId === currentCost.modelId
      )
    );
  });

  const options: DowngradeOption[] = [];

  for (const candidate of candidates) {
    const taskClassification = candidate.taskClassifications?.[
      workload.taskType as TaskType
    ];

    if (!taskClassification) {
      continue;
    }

    const pricing = findModelPricing(
      candidate.provider,
      candidate.modelId
    );

    if (!pricing || pricing.status !== "production") {
      continue;
    }

    const alternativeCost = calculateBaselineCost(
      {
        ...workload,
        provider: pricing.provider,
        model: pricing.model,
      },
      pricingDate
    );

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
      tier: taskClassification.tier,

      currentMonthlyCostUSD:
        currentCost.totalMonthlyCostUSD,

      alternativeMonthlyCostUSD:
        alternativeCost.totalMonthlyCostUSD,

      monthlySavingsUSD,
      savingsPercentage,

      pricingSourceUrl: pricing.sources.standard.url,

      reason: taskClassification.explanation,
      qualityTradeOff: taskClassification.tradeOff,
      evidenceUrl: taskClassification.evidenceUrl,
      confidence: taskClassification.confidence,
    });
  }

  return options.sort(
    (a, b) =>
      a.alternativeMonthlyCostUSD -
      b.alternativeMonthlyCostUSD
  );
}
