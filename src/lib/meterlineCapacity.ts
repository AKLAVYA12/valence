
import type { Workload } from "./workloadSchema";
import { calculateOptimizedCost } from "./optimizationEngine";

export const METERLINE_DISCOUNT_RATE = 0.20;

export type MeterlineCapacityResult = {
  standardOptimizedCostUSD: number;
  committedCapacityCostUSD: number;
  additionalMonthlySavingsUSD: number;
  additionalAnnualSavingsUSD: number;
  discountPercentage: number;
  totalMonthlySavingsUSD: number;
  totalAnnualSavingsUSD: number;
  reason: string;
};

  export function calculateMeterlineCapacitySavings(
    workload: Workload,
    pricingDate: string = new Date().toISOString().slice(0, 10)
  ): MeterlineCapacityResult | null {
  const optimization = calculateOptimizedCost(
    workload,
    pricingDate
  );

  if (!optimization) return null;

  const standardOptimizedCostUSD =
    optimization.optimizedMonthlyCostUSD;

  const committedCapacityCostUSD =
    standardOptimizedCostUSD * (1 - METERLINE_DISCOUNT_RATE);

  const additionalMonthlySavingsUSD =
    standardOptimizedCostUSD - committedCapacityCostUSD;

  const additionalAnnualSavingsUSD =
    additionalMonthlySavingsUSD * 12;

  const totalMonthlySavingsUSD =
    optimization.currentMonthlyCostUSD - committedCapacityCostUSD;

  const totalAnnualSavingsUSD =
    totalMonthlySavingsUSD * 12;

  return {
    standardOptimizedCostUSD,
    committedCapacityCostUSD,
    additionalMonthlySavingsUSD,
    additionalAnnualSavingsUSD,
    discountPercentage: METERLINE_DISCOUNT_RATE * 100,
    totalMonthlySavingsUSD,
    totalAnnualSavingsUSD,
    reason:
      "Illustrative scenario applying the assignment's assumed 20% Meterline committed-capacity discount to the already optimized monthly cost.",
  };
}
