import type { Workload } from "./workloadSchema";
import { calculateBaselineCost } from "./baseCost";
import { findDowngradeOptions } from "./modelDowngrade";
import { calculatePromptCachingSavings } from "./promptCaching";
import { calculateBatchSavings } from "./batchOptimization";

export type OptimizationResult = {
  currentMonthlyCostUSD: number;
  optimizedMonthlyCostUSD: number;
  monthlySavingsUSD: number;
  annualSavingsUSD: number;
  savingsPercentage: number;
  recommendedProvider: string;
  recommendedModel: string;
  optimizationSteps: string[];
};

export function calculateOptimizedCost(
  workload: Workload
): OptimizationResult | null {
  const baseline = calculateBaselineCost(workload);

  if (!baseline) return null;

  const downgradeOptions = findDowngradeOptions(workload);
  const bestOption = downgradeOptions[0];

  const selectedWorkload: Workload = bestOption
    ? {
        ...workload,
        provider: bestOption.provider as Workload["provider"],
        model: bestOption.model,
      }
    : workload;

  const caching = calculatePromptCachingSavings(selectedWorkload);
  const batch = calculateBatchSavings(selectedWorkload);

  // Temporary conservative selection:
  // Use the larger individual optimization, not their sum.
  const selectedBaseline = calculateBaselineCost(selectedWorkload);

if (!selectedBaseline) return null;

    const cachingCost =
    caching?.optimizedMonthlyCostUSD ??
    selectedBaseline.totalMonthlyCostUSD;

    const batchCost =
    batch?.optimizedMonthlyCostUSD ??
    selectedBaseline.totalMonthlyCostUSD;

  const optimizedMonthlyCostUSD = Math.min(cachingCost, batchCost);

  const monthlySavingsUSD =
    baseline.totalMonthlyCostUSD - optimizedMonthlyCostUSD;

  const savingsPercentage =
    baseline.totalMonthlyCostUSD > 0
      ? (monthlySavingsUSD / baseline.totalMonthlyCostUSD) * 100
      : 0;

  const optimizationSteps: string[] = [];

  if (bestOption) {
    optimizationSteps.push(
      `Model changed to ${bestOption.model} (${bestOption.provider}).`
    );
  }

  if (caching && cachingCost <= batchCost) {
    optimizationSteps.push("Prompt caching selected.");
  } else if (batch) {
    optimizationSteps.push("Batch processing selected.");
  }

  return {
    currentMonthlyCostUSD: baseline.totalMonthlyCostUSD,
    optimizedMonthlyCostUSD,
    monthlySavingsUSD,
    annualSavingsUSD: monthlySavingsUSD * 12,
    savingsPercentage,
    recommendedProvider: selectedWorkload.provider,
    recommendedModel: selectedWorkload.model,
    optimizationSteps,
  };
}