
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

  let currentMonthlyCostUSD = 0;
  let optimizedMonthlyCostUSD = 0;
  let meterlineMonthlyCostUSD = 0;

  for (const line of lines) {
    currentMonthlyCostUSD += line.baseline.totalMonthlyCostUSD;
    optimizedMonthlyCostUSD += line.optimization.optimizedMonthlyCostUSD;
    meterlineMonthlyCostUSD += line.meterline.committedCapacityCostUSD;
  }

  const monthlySavingsUSD =
    currentMonthlyCostUSD - optimizedMonthlyCostUSD;

  const annualSavingsUSD = monthlySavingsUSD * 12;

  let savingsPercentage = 0;
  if (currentMonthlyCostUSD > 0) {
    savingsPercentage = (monthlySavingsUSD / currentMonthlyCostUSD) * 100;
  }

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
