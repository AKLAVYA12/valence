
import { describe, it, expect } from "vitest";
import { findDowngradeOptions } from "./modelDowngrade";
import { findModelPricing, MODEL_PRICING } from "./pricing";
import { MODEL_TIERS } from "./modelTiers";
import type { Workload } from "./workloadSchema";

function makeWorkload(
  overrides: Partial<Workload> = {}
): Workload {
  return {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 500,
    taskType: "Chat",
    quality: "Good enough",
    repeatedPrefixPercentage: 0,
    batchEligiblePercentage: 0,
    ...overrides,
  };
}

describe("findDowngradeOptions", () => {
  it("finds cheaper alternatives for a valid workload", () => {
    const options = findDowngradeOptions(makeWorkload());

    expect(options.length).toBeGreaterThan(0);
    expect(
      options.some((option) => option.modelId === "gpt-6.2-sol")
    ).toBe(true);
  });

  it("only recommends frontier models when frontier is required", () => {
    const options = findDowngradeOptions(
      makeWorkload({ quality: "Frontier" })
    );

    expect(
      options.every((option) => option.tier === "frontier")
    ).toBe(true);
  });

  it("never recommends preview models", () => {
    const options = findDowngradeOptions(
      makeWorkload({ quality: "Cheapest that works" })
    );

    expect(
      options.some(
        (option) => option.modelId === "qwen/qwen3.8-27b"
      )
    ).toBe(false);

    for (const option of options) {
      const pricing = findModelPricing(
        option.provider,
        option.modelId
      );

      expect(pricing?.status).toBe("production");
    }
  });

  it("returns only alternatives with positive savings", () => {
    const options = findDowngradeOptions(makeWorkload());

    expect(
      options.every((option) => option.monthlySavingsUSD > 0)
    ).toBe(true);
  });

  it("sorts alternatives from cheapest to most expensive", () => {
    const options = findDowngradeOptions(
      makeWorkload({ quality: "Cheapest that works" })
    );

    for (let i = 1; i < options.length; i++) {
      expect(
        options[i]!.alternativeMonthlyCostUSD
      ).toBeGreaterThanOrEqual(
        options[i - 1]!.alternativeMonthlyCostUSD
      );
    }
  });

  it("does not recommend lightweight models for code generation", () => {
    const options = findDowngradeOptions(
      makeWorkload({
        taskType: "Code",
        quality: "Cheapest that works",
      })
    );

    expect(
      options.every((option) => option.tier !== "lightweight")
    ).toBe(true);
  });

  it("returns an empty array for an unknown current model", () => {
    const options = findDowngradeOptions(
      makeWorkload({
        model: "unknown-model",
      })
    );

    expect(options).toEqual([]);
  });

  it("returns an empty array for an unsupported quality requirement", () => {
    const invalidQuality = { ...makeWorkload(), quality: "Unknown" } as unknown as Workload;
    const options = findDowngradeOptions(invalidQuality);

    expect(options).toEqual([]);
  });

  it("stores separate classifications for supported tasks", () => {
    const flash = MODEL_TIERS.find((entry) => entry.modelId === "deepseek-flash");
    expect(flash?.taskClassifications?.Chat?.tier).toBe("balanced");
    expect(flash?.taskClassifications?.Code?.tier).toBe("frontier");
    expect(flash?.taskClassifications?.Code?.confidence).toBe("medium");
    expect(flash?.taskClassifications?.Code?.evidenceUrl).toContain("deepseek.com");
  });

  it("has a task classification for every production pricing entry", () => {
    for (const pricing of MODEL_PRICING.filter((entry) => entry.status === "production")) {
      const tier = MODEL_TIERS.find((entry) => entry.modelId === pricing.modelId);
      expect(tier?.taskClassifications).toBeDefined();
      expect(Object.keys(tier?.taskClassifications ?? {}).length).toBeGreaterThan(0);
    }
  });
});
