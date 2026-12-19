
import type { Workload } from "./workloadSchema";
import {
  calculateBaselineCost,
  type BaselineCostResult,
} from "./baseCost";
import {
  calculateOptimizedCost,
  type OptimizationResult,
} from "./optimizationEngine";
import {
  calculateMeterlineCapacitySavings,
  type MeterlineCapacityResult,
} from "./meterlineCapacity";
import { findDowngradeOptions, type DowngradeOption } from "./modelDowngrade";

export type PortfolioLineResult = {
  workload: Workload;
  baseline: BaselineCostResult;
  optimization: OptimizationResult;
  meterline: MeterlineCapacityResult;
  alternatives: DowngradeOption[];
};

export type PortfolioResult = {
  lines: PortfolioLineResult[];
  currentMonthlyCostUSD: number;
  optimizedMonthlyCostUSD: number;
  monthlySavingsUSD: number;
  annualSavingsUSD: number;
  savingsPercentage: number;
  meterlineMonthlyCostUSD: number;
  meterlineMonthlySavingsUSD: number;
  meterlineAnnualSavingsUSD: number;
};

export function calculatePortfolioResults(
  workloads: Workload[],
  pricingDate: string = new Date().toISOString().slice(0, 10)
): PortfolioResult | null {
  if (workloads.length === 0) return null;

  const lines: PortfolioLineResult[] = [];

  for (const workload of workloads) {
    const baseline = calculateBaselineCost(workload, pricingDate);

    const optimization = calculateOptimizedCost(
      workload,
      pricingDate
    );

    const meterline = calculateMeterlineCapacitySavings(
      workload,
      pricingDate
    );

    // Do not produce incomplete portfolio results.
    if (!baseline) {
      console.error(
        "Baseline calculation failed:",
        workload.provider,
        workload.model
      );
      return null;
    }

    if (!optimization) {
      console.error(
        "Optimization calculation failed:",
        workload.provider,
        workload.model
      );
      return null;
    }

    if (!meterline) {
      console.error(
        "Meterline calculation failed:",
        workload.provider,
        workload.model
      );
      return null;
    }

    lines.push({
      workload,
      baseline,
      optimization,
      meterline,
      alternatives: findDowngradeOptions(workload, pricingDate).slice(0, 3),
    });
  }

  const currentMonthlyCostUSD = lines.reduce(
    (total, line) => total + line.baseline.totalMonthlyCostUSD,
    0
  );

  const optimizedMonthlyCostUSD = lines.reduce(
    (total, line) =>
      total + line.optimization.optimizedMonthlyCostUSD,
    0
  );

  const monthlySavingsUSD =
    currentMonthlyCostUSD - optimizedMonthlyCostUSD;

  const annualSavingsUSD = monthlySavingsUSD * 12;

  const savingsPercentage =
    currentMonthlyCostUSD > 0
      ? (monthlySavingsUSD / currentMonthlyCostUSD) * 100
      : 0;

  const meterlineMonthlyCostUSD = lines.reduce(
    (total, line) =>
      total + line.meterline.committedCapacityCostUSD,
    0
  );

  const meterlineMonthlySavingsUSD =
    currentMonthlyCostUSD - meterlineMonthlyCostUSD;

  const meterlineAnnualSavingsUSD =
    meterlineMonthlySavingsUSD * 12;

  return {
    lines,
    currentMonthlyCostUSD,
    optimizedMonthlyCostUSD,
    monthlySavingsUSD,
    annualSavingsUSD,
    savingsPercentage,
    meterlineMonthlyCostUSD,
    meterlineMonthlySavingsUSD,
    meterlineAnnualSavingsUSD,
  };
}
