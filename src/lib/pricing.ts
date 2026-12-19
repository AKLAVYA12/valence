
/**
 * VALENCE — Official Model Pricing Catalogue
 *
 * All prices are USD per 1 million tokens.
 * Sources were checked on 2026-12-19.
 *
 * This file contains pricing data only.
 * Cost calculations will live in a separate module.
 */

export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Groq";

export type PricingSource = {
  url: string;
  checkedAt: string;
};

export type TokenRates = {
  inputPerMillion: number;
  outputPerMillion: number;
};

export type CacheWriteRate = {
  duration: string;
  inputPerMillion: number;
};

export type CachePricing = {
  mode: "implicit" | "explicit";

  readInputPerMillion?: number;

  writeRates?: CacheWriteRate[];

  storagePerMillionTokensPerHour?: number;
};

export type PricingVariant = {
  label: string;
  appliesWhen: string;

  validFrom?: string;
  validUntil?: string;

  // Applies when input tokens per request exceed this threshold.
  minInputTokensPerRequestExclusive?: number;

  standard: TokenRates;
  caching?: CachePricing;
  batch?: TokenRates;
};

export type ModelPricing = {
  provider: Provider;
  model: string;
  modelId: string;

  status: "production" | "preview" | "deprecated";

  // Normal API pricing
  standard: TokenRates;

  // Optional prompt caching
  caching?: CachePricing;

  // Optional batch pricing
  batch?: TokenRates;

  // Special conditions or scheduled price changes
  variants?: PricingVariant[];

  aliases?: string[];

  sources: {
    standard: PricingSource;
    caching?: PricingSource;
    batch?: PricingSource;
  };

  notes?: string[];
};

const CHECKED_AT = "2026-12-19";

const openAIPricingSource: PricingSource = {
  url: "https://developers.openai.com/api/docs/pricing",
  checkedAt: CHECKED_AT,
};

const anthropicPricingSource: PricingSource = {
  url: "https://platform.claude.com/docs/en/about-claude/pricing",
  checkedAt: CHECKED_AT,
};

const googlePricingSource: PricingSource = {
  url: "https://ai.google.dev/gemini-api/docs/pricing",
  checkedAt: CHECKED_AT,
};

const mistralPricingSource: PricingSource = {
  url: "https://docs.mistral.ai/inference/pricing",
  checkedAt: CHECKED_AT,
};

const deepSeekPricingSource: PricingSource = {
  url: "https://api-docs.deepseek.com/quick_start/pricing/",
  checkedAt: CHECKED_AT,
};

export const MODEL_PRICING: ModelPricing[] = [
  // =====================================================
  // OPENAI
  // =====================================================

  {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    modelId: "gpt-6.3-astra",
    status: "production",

    standard: {
      inputPerMillion: 8.0,
      outputPerMillion: 40.0,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.4,
      writeRates: [
        { duration: "30 minutes", inputPerMillion: 10.0 },
        { duration: "12 hours", inputPerMillion: 20.0 },
      ],
    },

    batch: {
      inputPerMillion: 4.0,
      outputPerMillion: 20.0,
    },

    sources: {
      standard: openAIPricingSource,
      caching: openAIPricingSource,
      batch: openAIPricingSource,
    },

    notes: [
      "Short-context rates apply up to 272,000 input tokens.",
      "Long-context rates are represented in a separate pricing variant.",
    ],

    variants: [
      {
  label: "Long context",
  appliesWhen: "Input exceeds 272,000 tokens",
  minInputTokensPerRequestExclusive: 272_000,

  standard: {
    inputPerMillion: 16.0,
    outputPerMillion: 60.0,
  },

  caching: {
    mode: "implicit",
    readInputPerMillion: 0.8,
    writeRates: [
      { duration: "30 minutes", inputPerMillion: 20.0 },
      { duration: "12 hours", inputPerMillion: 40.0 },
    ],
  },

  batch: {
    inputPerMillion: 8.0,
    outputPerMillion: 30.0,
  },
},
    ],
  },

  {
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    modelId: "gpt-6.2-sol",
    status: "production",

    standard: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.1,
      writeRates: [
        { duration: "30 minutes", inputPerMillion: 2.5 },
        { duration: "12 hours", inputPerMillion: 5.0 },
      ],
    },

    batch: {
      inputPerMillion: 1.0,
      outputPerMillion: 5.0,
    },

    sources: {
      standard: openAIPricingSource,
      caching: openAIPricingSource,
      batch: openAIPricingSource,
    },
  },

  {
    provider: "OpenAI",
    model: "GPT-6.1 Terra",
    modelId: "gpt-6.1-terra",
    status: "production",

    standard: {
      inputPerMillion: 1.0,
      outputPerMillion: 5.0,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.05,
      writeRates: [
        { duration: "30 minutes", inputPerMillion: 1.25 },
        { duration: "12 hours", inputPerMillion: 2.5 },
      ],
    },

    batch: {
      inputPerMillion: 0.5,
      outputPerMillion: 2.5,
    },

    sources: {
      standard: openAIPricingSource,
      caching: openAIPricingSource,
      batch: openAIPricingSource,
    },
  },

  {
    provider: "OpenAI",
    model: "GPT-6 Luna",
    modelId: "gpt-6-luna",
    status: "production",

    standard: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.01,
      writeRates: [
        { duration: "30 minutes", inputPerMillion: 0.125 },
        { duration: "12 hours", inputPerMillion: 0.25 },
      ],
    },

    batch: {
      inputPerMillion: 0.05,
      outputPerMillion: 0.25,
    },

    sources: {
      standard: openAIPricingSource,
      caching: openAIPricingSource,
      batch: openAIPricingSource,
    },
  },

  // =====================================================
  // ANTHROPIC
  // =====================================================

  {
    provider: "Anthropic",
    model: "Claude Fable 5.2",
    modelId: "claude-fable-5-2",
    status: "production",

    standard: {
      inputPerMillion: 8.0,
      outputPerMillion: 40.0,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.2,
      writeRates: [
        { duration: "5 minutes", inputPerMillion: 10.0 },
        { duration: "1 hour", inputPerMillion: 16.0 },
      ],
    },

    batch: {
      inputPerMillion: 4.0,
      outputPerMillion: 20.0,
    },

    sources: {
      standard: anthropicPricingSource,
      caching: anthropicPricingSource,
      batch: anthropicPricingSource,
    },
  },

  {
    provider: "Anthropic",
    model: "Claude Opus 5.5",
    modelId: "claude-opus-5-5",
    status: "production",

    standard: {
      inputPerMillion: 4.0,
      outputPerMillion: 20.0,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.2,
      writeRates: [
        { duration: "5 minutes", inputPerMillion: 5.0 },
        { duration: "1 hour", inputPerMillion: 8.0 },
      ],
    },

    batch: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
    },

    sources: {
      standard: anthropicPricingSource,
      caching: anthropicPricingSource,
      batch: anthropicPricingSource,
    },
  },

  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    modelId: "claude-sonnet-5-5",
    status: "production",

    standard: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.1,
      writeRates: [
        { duration: "5 minutes", inputPerMillion: 2.5 },
        { duration: "1 hour", inputPerMillion: 4.0 },
      ],
    },

    batch: {
      inputPerMillion: 1.0,
      outputPerMillion: 5.0,
    },

    sources: {
      standard: anthropicPricingSource,
      caching: anthropicPricingSource,
      batch: anthropicPricingSource,
    },
  },

  {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    modelId: "claude-haiku-5-5",
    status: "production",

    standard: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.01,
      writeRates: [
        { duration: "5 minutes", inputPerMillion: 0.125 },
        { duration: "1 hour", inputPerMillion: 0.2 },
      ],
    },

    batch: {
      inputPerMillion: 0.05,
      outputPerMillion: 0.25,
    },

    sources: {
      standard: anthropicPricingSource,
      caching: anthropicPricingSource,
      batch: anthropicPricingSource,
    },

    notes: [
      "Base and batch rates apply to prompts up to 100,000 tokens.",
    ],

    variants: [

{
  label: "Long prompt",
  appliesWhen: "Prompt exceeds 100,000 tokens",
  minInputTokensPerRequestExclusive: 100_000,

  standard: {
    inputPerMillion: 0.5,
    outputPerMillion: 2.5,
  },

  caching: {
    mode: "explicit",
    readInputPerMillion: 0.05,
    writeRates: [
      { duration: "5 minutes", inputPerMillion: 0.625 },
      { duration: "1 hour", inputPerMillion: 1.0 },
    ],
  },

  batch: {
    inputPerMillion: 0.25,
    outputPerMillion: 1.25,
  },
},
    ],
  },

  // =====================================================
  // GOOGLE GEMINI
  // =====================================================

  {
    provider: "Google Gemini",
    model: "Gemini 4 Carbon",
    modelId: "gemini-4-carbon",
    status: "production",

    standard: {
      inputPerMillion: 4.0,
      outputPerMillion: 20.0,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.2,
    },

    batch: {
      inputPerMillion: 2.0,
      outputPerMillion: 10.0,
    },

    sources: {
      standard: googlePricingSource,
      caching: googlePricingSource,
      batch: googlePricingSource,
    },

    notes: [
      "Implicit caching only at the checked date.",
      "Starting 2027-01-12, Google announces a new Gemini 4 cache-write price.",
    ],

    variants: [
      {
        label: "Gemini 4 caching update",
        appliesWhen: "Requests on or after 2027-01-12",
        validFrom: "2027-01-12",

        standard: {
          inputPerMillion: 4.0,
          outputPerMillion: 20.0,
        },

        caching: {
          mode: "implicit",
          readInputPerMillion: 0.2,
          writeRates: [
            { duration: "5 minutes minimum TTL", inputPerMillion: 5.0 },
          ],
        },

        batch: {
          inputPerMillion: 2.0,
          outputPerMillion: 10.0,
        },
      },
    ],
  },

  {
    provider: "Google Gemini",
    model: "Gemini 4 Neon",
    modelId: "gemini-4-neon",
    status: "production",

    standard: {
      inputPerMillion: 3.0,
      outputPerMillion: 15.0,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.15,
    },

    batch: {
      inputPerMillion: 1.5,
      outputPerMillion: 7.5,
    },

    sources: {
      standard: googlePricingSource,
      caching: googlePricingSource,
      batch: googlePricingSource,
    },

    notes: [
      "Implicit caching only at the checked date.",
      "Starting 2027-01-12, Google announces a new Gemini 4 cache-write price.",
    ],

    variants: [
      {
        label: "Gemini 4 caching update",
        appliesWhen: "Requests on or after 2027-01-12",
        validFrom: "2027-01-12",

        standard: {
          inputPerMillion: 3.0,
          outputPerMillion: 15.0,
        },

        caching: {
          mode: "implicit",
          readInputPerMillion: 0.15,
          writeRates: [
            { duration: "5 minutes minimum TTL", inputPerMillion: 3.75 },
          ],
        },

        batch: {
          inputPerMillion: 1.5,
          outputPerMillion: 7.5,
        },
      },
    ],
  },

  {
    provider: "Google Gemini",
    model: "Gemini 3.8 Flash",
    modelId: "gemini-3.8-flash",
    status: "production",

    standard: {
      inputPerMillion: 0.75,
      outputPerMillion: 3.75,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.075,
      storagePerMillionTokensPerHour: 0.5,
    },

    batch: {
      inputPerMillion: 0.375,
      outputPerMillion: 1.875,
    },

    sources: {
      standard: googlePricingSource,
      caching: googlePricingSource,
      batch: googlePricingSource,
    },

    notes: [
      "These rates are valid through 2026-12-31.",
      "Google has published new rates effective 2027-01-01.",
    ],

    variants: [
      {
        label: "2027 price update",
        appliesWhen: "Requests on or after 2027-01-01",
        validFrom: "2027-01-01",

        standard: {
          inputPerMillion: 1.5,
          outputPerMillion: 7.5,
        },

        caching: {
          mode: "explicit",
          readInputPerMillion: 0.15,
          storagePerMillionTokensPerHour: 1.0,
        },

        batch: {
          inputPerMillion: 0.75,
          outputPerMillion: 3.75,
        },
      },
    ],
  },

  {
    provider: "Google Gemini",
    model: "Gemini 3.5 Flash-Lite",
    modelId: "gemini-3.5-flash-lite",
    status: "production",

    standard: {
      inputPerMillion: 0.3,
      outputPerMillion: 2.5,
    },

    caching: {
      mode: "explicit",
      readInputPerMillion: 0.03,
      storagePerMillionTokensPerHour: 1.0,
    },

    batch: {
      inputPerMillion: 0.15,
      outputPerMillion: 1.25,
    },

    sources: {
      standard: googlePricingSource,
      caching: googlePricingSource,
      batch: googlePricingSource,
    },
  },

  // =====================================================
  // MISTRAL
  // =====================================================

  {
    provider: "Mistral",
    model: "Mistral Large 4",
    modelId: "mistral-large-4-0",
    status: "preview",

    standard: {
      inputPerMillion: 0.7,
      outputPerMillion: 2.1,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.07,
    },

    batch: {
      inputPerMillion: 0.35,
      outputPerMillion: 1.05,
    },

    sources: {
      standard: mistralPricingSource,
      caching: mistralPricingSource,
      batch: {
        url: "https://docs.mistral.ai/inference/batch-processing",
        checkedAt: CHECKED_AT,
      },
    },
  },

  {
    provider: "Mistral",
    model: "Mistral Small 4",
    modelId: "mistral-small-4-0-26-03",
    status: "production",

    standard: {
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.015,
    },

    batch: {
      inputPerMillion: 0.075,
      outputPerMillion: 0.3,
    },

    sources: {
      standard: mistralPricingSource,
      caching: mistralPricingSource,
      batch: {
        url: "https://docs.mistral.ai/inference/batch-processing",
        checkedAt: CHECKED_AT,
      },
    },

    notes: [
      "Cached input is priced separately. The catalogue models it as implicit caching.",
    ],
  },

  {
    provider: "Mistral",
    model: "Ministral 3 (3B)",
    modelId: "ministral-3b-2512",
    status: "production",

    standard: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.1,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.01,
    },

    batch: {
      inputPerMillion: 0.05,
      outputPerMillion: 0.05,
    },

    sources: {
      standard: mistralPricingSource,
      caching: mistralPricingSource,
      batch: {
        url: "https://docs.mistral.ai/inference/batch-processing",
        checkedAt: CHECKED_AT,
      },
    },
  },

  // =====================================================
  // DEEPSEEK
  // =====================================================

  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    modelId: "deepseek-v4-pro",
    status: "production",

    // Peak rates are used as the conservative default.
    standard: {
      inputPerMillion: 1.32,
      outputPerMillion: 3.96,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.044,
    },

    sources: {
      standard: deepSeekPricingSource,
      caching: deepSeekPricingSource,
    },

    notes: [
      "Peak and off-peak rates differ.",
      "The default standard rate is the peak rate.",
      "No batch discount is included.",
    ],

    variants: [
      {
        label: "Off-peak",
        appliesWhen:
          "Outside weekday peak hours (UTC), including weekends and Chinese public holidays",

        standard: {
          inputPerMillion: 0.66,
          outputPerMillion: 1.98,
        },

        caching: {
          mode: "implicit",
          readInputPerMillion: 0.022,
        },
      },
    ],
  },

  {
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    modelId: "deepseek-flash",
    status: "production",

    standard: {
      inputPerMillion: 0.3,
      outputPerMillion: 1.2,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.006,
    },

    sources: {
      standard: deepSeekPricingSource,
      caching: deepSeekPricingSource,
    },

    notes: [
      "Peak and off-peak rates differ.",
      "The default standard rate is the peak rate.",
      "No batch discount is included.",
    ],

    variants: [
      {
        label: "Off-peak",
        appliesWhen:
          "Outside weekday peak hours (UTC), including weekends and Chinese public holidays",

        standard: {
          inputPerMillion: 0.15,
          outputPerMillion: 0.6,
        },

        caching: {
          mode: "implicit",
          readInputPerMillion: 0.003,
        },
      },
    ],
  },

  // =====================================================
  // GROQ — HOSTED OPEN-WEIGHT MODELS
  // =====================================================

  {
    provider: "Groq",
    model: "GPT-OSS 120B",
    modelId: "openai/gpt-oss-120b",
    status: "production",

    standard: {
      inputPerMillion: 0.33,
      outputPerMillion: 0.71,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.17,
    },

    sources: {
      standard: {
        url: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
        checkedAt: CHECKED_AT,
      },
      caching: {
        url: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
        checkedAt: CHECKED_AT,
      },
    },

    notes: [
      "Hosted by Groq; original model creator is OpenAI.",
    ],
  },

  {
    provider: "Groq",
    model: "GPT-OSS 20B",
    modelId: "openai/gpt-oss-20b",
    status: "production",

    standard: {
      inputPerMillion: 0.17,
      outputPerMillion: 0.36,
    },

    caching: {
      mode: "implicit",
      readInputPerMillion: 0.09,
    },

    sources: {
      standard: {
        url: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
        checkedAt: CHECKED_AT,
      },
      caching: {
        url: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
        checkedAt: CHECKED_AT,
      },
    },

    notes: [
      "Hosted by Groq; original model creator is OpenAI.",
    ],
  },

  {
    provider: "Groq",
    model: "Qwen 3.8 27B",
    modelId: "qwen/qwen3.8-27b",
    status: "preview",

    standard: {
      inputPerMillion: 0.8,
      outputPerMillion: 4.0,
    },

    sources: {
      standard: {
        url: "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
        checkedAt: CHECKED_AT,
      },
    },

    notes: [
      "Preview model. Do not treat as a stable production recommendation.",
      "Original model creator is Alibaba; hosting provider is Groq.",
    ],
  },
];

export type ResolvedModelPricing = {
  standard: TokenRates;
  caching?: CachePricing;
  batch?: TokenRates;
  variantLabel?: string;
};

/**
 * Resolves the applicable model pricing using:
 * - Input tokens per request
 * - Effective pricing date
 *
 * Variants without machine-readable conditions are ignored.
 * For example, DeepSeek off-peak pricing requires a scheduling
 * assumption and must not be applied automatically.
 */
export function resolveModelPricing(
  pricing: ModelPricing,
  inputTokensPerRequest: number,
  pricingDate: string = new Date().toISOString().slice(0, 10)
): ResolvedModelPricing {
  const applicableVariants = (pricing.variants ?? [])
    .filter((variant) => {
      const hasMachineReadableCondition =
        variant.minInputTokensPerRequestExclusive !== undefined ||
        variant.validFrom !== undefined ||
        variant.validUntil !== undefined;

      if (!hasMachineReadableCondition) {
        return false;
      }

      if (
        variant.minInputTokensPerRequestExclusive !== undefined &&
        inputTokensPerRequest <=
          variant.minInputTokensPerRequestExclusive
      ) {
        return false;
      }

      if (
        variant.validFrom !== undefined &&
        pricingDate < variant.validFrom
      ) {
        return false;
      }

      if (
        variant.validUntil !== undefined &&
        pricingDate > variant.validUntil
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const specificity = (variant: PricingVariant) =>
        Number(
          variant.minInputTokensPerRequestExclusive !== undefined
        ) +
        Number(variant.validFrom !== undefined) +
        Number(variant.validUntil !== undefined);

      return (
        specificity(b) - specificity(a) ||
        (b.validFrom ?? "").localeCompare(a.validFrom ?? "")
      );
    });

  const selectedVariant = applicableVariants[0];

  return {
    standard: selectedVariant?.standard ?? pricing.standard,
    caching: selectedVariant?.caching ?? pricing.caching,
    batch: selectedVariant?.batch ?? pricing.batch,
    variantLabel: selectedVariant?.label,
  };
}

/**
 * Find a pricing entry using its provider and
 * display name, exact API model ID, or registered alias.
 */
export function findModelPricing(
  provider: string,
  modelIdentifier: string
): ModelPricing | undefined {
  const normalize = (value: string) =>
    value.trim().toLowerCase();

  const searchedModel = normalize(modelIdentifier);

  return MODEL_PRICING.find((entry) => {
    if (entry.provider !== provider) {
      return false;
    }

    const identifiers = [
      entry.model,
      entry.modelId,
      ...(entry.aliases ?? []),
    ];

    return identifiers.some(
      (identifier) => normalize(identifier) === searchedModel
    );
  });
}
