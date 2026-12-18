
import { describe, it, expect } from "vitest";
import { findDowngradeOptions } from "./modelDowngrade";
import { findModelPricing } from "./pricing";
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
    const options = findDowngradeOptions(
      makeWorkload({ quality: "Unknown" })
    );

    expect(options).toEqual([]);
  });
});
