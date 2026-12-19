import type { Workload } from "./workloadSchema";
import { calculateBaselineCost } from "./baseCost";
import { findDowngradeOptions } from "./modelDowngrade";
import { calculatePromptCachingSavings } from "./promptCaching";
import { calculateBatchSavings } from "./batchOptimization";
import type { ClassificationConfidence } from "./modelTiers";

// Routing is an estimate: 30% of requests are assumed to be simple enough
// for a lower-tier model. Users should validate this split with their own data.
export const ASSUMED_ROUTING_SHARE = 0.3;

export type SavingsBreakdown = {
  modelDowngradeUSD: number;
  promptCachingUSD: number;
  batchProcessingUSD: number;
  modelRoutingUSD: number;
};

export type OptimizationResult = {
  currentMonthlyCostUSD: number;
  optimizedMonthlyCostUSD: number;
  monthlySavingsUSD: number;
  annualSavingsUSD: number;
  savingsPercentage: number;
  recommendedProvider: string;
  recommendedModel: string;
  routedProvider: string | null;
  routedModel: string | null;
  routingSharePercentage: number;
  savingsBreakdown: SavingsBreakdown;
  recommendationReason: string;
  qualityTradeOff: string;
  recommendationEvidenceUrl: string | null;
  recommendationConfidence: ClassificationConfidence | null;
  optimizationSteps: string[];
};

type CostScenario = {
  primaryProvider: string;
  primaryModel: string;
  primaryShare: number;
  routedProvider: string | null;
  routedModel: string | null;
  routedShare: number;
  useRouting: boolean;
  reason: string | null;
  qualityTradeOff: string | null;
  evidenceUrl: string | null;
  confidence: ClassificationConfidence | null;
};

type ScenarioCosts = {
  baselineCostUSD: number;
  cachingSavingsUSD: number;
  batchSavingsUSD: number;
  optimizedCostUSD: number;
};

function getScenarioCost(
  workload: Workload,
  scenario: CostScenario,
  pricingDate: string
) {
  const portions = [
    {
      provider: scenario.primaryProvider,
      model: scenario.primaryModel,
      share: scenario.primaryShare,
    },
  ];

  if (scenario.routedProvider && scenario.routedModel) {
    portions.push({
      provider: scenario.routedProvider,
      model: scenario.routedModel,
      share: scenario.routedShare,
    });
  }

  let baselineCostUSD = 0;
  let cachingSavingsUSD = 0;
  let batchSavingsUSD = 0;

  for (const portion of portions) {
    const portionWorkload: Workload = {
      ...workload,
      provider: portion.provider,
      model: portion.model,
      requestsPerMonth: workload.requestsPerMonth * portion.share,
    };

    const baseline = calculateBaselineCost(portionWorkload, pricingDate);
    if (!baseline) return null;

    baselineCostUSD += baseline.totalMonthlyCostUSD;

    const caching = calculatePromptCachingSavings(
      portionWorkload,
      pricingDate
    );
    if (caching) {
      // Batch and caching are assigned to separate traffic. Caching is only
      // counted on the portion that is not processed in a batch.
      const nonBatchShare =
        1 - workload.batchEligiblePercentage / 100;
      cachingSavingsUSD += caching.monthlySavingsUSD * nonBatchShare;
    }

    const batch = calculateBatchSavings(portionWorkload, pricingDate);
    if (batch) batchSavingsUSD += batch.monthlySavingsUSD;
  }

  return {
    baselineCostUSD,
    cachingSavingsUSD,
    batchSavingsUSD,
    optimizedCostUSD: Math.max(
      0,
      baselineCostUSD - cachingSavingsUSD - batchSavingsUSD
    ),
  };
}

export function calculateOptimizedCost(
  workload: Workload,
  pricingDate: string = new Date().toISOString().slice(0, 10)
): OptimizationResult | null {
  const current = calculateBaselineCost(workload, pricingDate);
  if (!current) return null;

  const scenarios: CostScenario[] = [
    {
      primaryProvider: workload.provider,
      primaryModel: workload.model,
      primaryShare: 1,
      routedProvider: null,
      routedModel: null,
      routedShare: 0,
      useRouting: false,
      reason: null,
      qualityTradeOff: null,
      evidenceUrl: null,
      confidence: null,
    },
  ];

  const downgradeOptions = findDowngradeOptions(workload, pricingDate);
  for (const option of downgradeOptions) {
    scenarios.push({
      primaryProvider: option.provider,
      primaryModel: option.model,
      primaryShare: 1,
      routedProvider: null,
      routedModel: null,
      routedShare: 0,
      useRouting: false,
      reason: option.reason,
      qualityTradeOff: option.qualityTradeOff,
      evidenceUrl: option.evidenceUrl,
      confidence: option.confidence,
    });
  }

  const canRoute =
    workload.quality !== "Frontier" &&
    [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ].includes(workload.taskType);

  if (canRoute) {
    const lightweight = findDowngradeOptions(
      { ...workload, quality: "Cheapest that works" },
      pricingDate
    ).find((option) => option.tier === "lightweight");

    if (lightweight) {
      scenarios.push({
        primaryProvider: workload.provider,
        primaryModel: workload.model,
        primaryShare: 1 - ASSUMED_ROUTING_SHARE,
        routedProvider: lightweight.provider,
        routedModel: lightweight.model,
        routedShare: ASSUMED_ROUTING_SHARE,
        useRouting: true,
        reason: lightweight.reason,
        qualityTradeOff: lightweight.qualityTradeOff,
        evidenceUrl: lightweight.evidenceUrl,
        confidence: lightweight.confidence,
      });
    }
  }

  let bestScenario: CostScenario | null = null;
  let bestCosts: ScenarioCosts | null = null;

  for (const scenario of scenarios) {
    const costs = getScenarioCost(workload, scenario, pricingDate);
    if (costs && (!bestCosts || costs.optimizedCostUSD < bestCosts.optimizedCostUSD)) {
      bestScenario = scenario;
      bestCosts = costs;
    }
  }

  if (!bestScenario || !bestCosts) return null;

  const baseModelSavings = bestScenario.useRouting
    ? 0
    : Math.max(0, current.totalMonthlyCostUSD - bestCosts.baselineCostUSD);
  const routingSavings = bestScenario.useRouting
    ? Math.max(0, current.totalMonthlyCostUSD - bestCosts.baselineCostUSD)
    : 0;

  const savingsBreakdown: SavingsBreakdown = {
    modelDowngradeUSD: baseModelSavings,
    promptCachingUSD: bestCosts.cachingSavingsUSD,
    batchProcessingUSD: bestCosts.batchSavingsUSD,
    modelRoutingUSD: routingSavings,
  };

  const monthlySavingsUSD = Math.max(
    0,
    current.totalMonthlyCostUSD - bestCosts.optimizedCostUSD
  );
  const savingsPercentage = current.totalMonthlyCostUSD > 0
    ? (monthlySavingsUSD / current.totalMonthlyCostUSD) * 100
    : 0;

  const optimizationSteps: string[] = [];
  if (bestScenario.useRouting) {
    optimizationSteps.push(
      `Route ${ASSUMED_ROUTING_SHARE * 100}% of requests to ${bestScenario.routedModel} (${bestScenario.routedProvider}); the remaining requests stay on the current model.`
    );
  } else if (bestScenario.primaryModel !== workload.model || bestScenario.primaryProvider !== workload.provider) {
    optimizationSteps.push(
      `Switch all requests to ${bestScenario.primaryModel} (${bestScenario.primaryProvider}).`
    );
  }
  if (bestCosts.cachingSavingsUSD > 0) {
    optimizationSteps.push(
      "Apply prompt caching to repeated prefixes on non-batched traffic."
    );
  }
  if (bestCosts.batchSavingsUSD > 0) {
    optimizationSteps.push(
      "Apply batch pricing only to requests marked as able to wait up to 24 hours."
    );
  }
  if (optimizationSteps.length === 0) {
    optimizationSteps.push("No eligible lower-cost optimization was found.");
  }

  return {
    currentMonthlyCostUSD: current.totalMonthlyCostUSD,
    optimizedMonthlyCostUSD: bestCosts.optimizedCostUSD,
    monthlySavingsUSD,
    annualSavingsUSD: monthlySavingsUSD * 12,
    savingsPercentage,
    recommendedProvider: bestScenario.primaryProvider,
    recommendedModel: bestScenario.primaryModel,
    routedProvider: bestScenario.routedProvider,
    routedModel: bestScenario.routedModel,
    routingSharePercentage: bestScenario.routedShare * 100,
    savingsBreakdown,
    recommendationReason: bestScenario.reason ??
      "No model change met the configured quality filter at a lower estimated cost; only eligible pricing levers are applied.",
    qualityTradeOff: bestScenario.qualityTradeOff ??
      "Keeping the current model avoids a model-quality change. The listed caching or batch assumptions may still differ from actual usage.",
    recommendationEvidenceUrl: bestScenario.evidenceUrl,
    recommendationConfidence: bestScenario.confidence,
    optimizationSteps,
  };
}
