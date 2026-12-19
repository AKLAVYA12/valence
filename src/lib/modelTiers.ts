
import type { Provider } from "./pricing";

export type QualityTier = "frontier" | "balanced" | "lightweight";

export type TaskType =
  | "Chat"
  | "Classification/Extraction"
  | "Summarization"
  | "Code"
  | "RAG/Q&A"
  | "Agentic/Multi-step";

export type ModelTier = {
  provider: Provider;
  modelId: string;
  /**
   * Legacy summary fields, kept temporarily so existing callers keep working.
   * New recommendation logic should use taskClassifications[taskType].
   */
  tier: QualityTier;
  supportedTasks: TaskType[];
  taskClassifications?: Partial<Record<TaskType, TaskClassification>>;
};

export type ClassificationConfidence = "low" | "medium";

export type TaskClassification = {
  tier: QualityTier;
  evidenceUrl: string;
  explanation: string;
  tradeOff: string;
  confidence: ClassificationConfidence;
};

// Provisional engineering classifications.
// These are candidate recommendations, not guaranteed quality equivalence.

const ALL_TASKS: TaskType[] = [
  "Chat",
  "Classification/Extraction",
  "Summarization",
  "Code",
  "RAG/Q&A",
  "Agentic/Multi-step",
];

const MODEL_TIER_CANDIDATES: Omit<ModelTier, "taskClassifications">[] = [
  // OpenAI
  {
    provider: "OpenAI",
    modelId: "gpt-6.3-astra",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6.2-sol",
    tier: "balanced",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6.1-terra",
    tier: "balanced",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "Code",
      "RAG/Q&A",
    ],
  },
  {
    provider: "OpenAI",
    modelId: "gpt-6-luna",
    tier: "lightweight",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ],
  },

  // Anthropic
  {
    provider: "Anthropic",
    modelId: "claude-fable-5-2",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Anthropic",
    modelId: "claude-opus-5-5",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Anthropic",
    modelId: "claude-sonnet-5-5",
    tier: "balanced",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Anthropic",
    modelId: "claude-haiku-5-5",
    tier: "lightweight",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ],
  },

  // Google Gemini
  {
    provider: "Google Gemini",
    modelId: "gemini-4-carbon",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Google Gemini",
    modelId: "gemini-4-neon",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Google Gemini",
    modelId: "gemini-3.8-flash",
    tier: "balanced",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Google Gemini",
    modelId: "gemini-3.5-flash-lite",
    tier: "lightweight",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ],
  },

  // Mistral
  {
    provider: "Mistral",
    modelId: "mistral-large-4-0",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Mistral",
    modelId: "mistral-small-4-0-26-03",
    tier: "balanced",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Mistral",
    modelId: "ministral-3b-2512",
    tier: "lightweight",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ],
  },

  // DeepSeek
  {
    provider: "DeepSeek",
    modelId: "deepseek-v4-pro",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "DeepSeek",
    modelId: "deepseek-flash",
    tier: "balanced",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "Code",
      "RAG/Q&A",
        "Agentic/Multi-step",
    ],
  },

  // Groq hosted open-weight models
  {
    provider: "Groq",
    modelId: "openai/gpt-oss-120b",
    tier: "frontier",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Groq",
    modelId: "qwen/qwen3.8-27b",
    tier: "balanced",
    supportedTasks: ALL_TASKS,
  },
  {
    provider: "Groq",
    modelId: "openai/gpt-oss-20b",
    tier: "lightweight",
    supportedTasks: [
      "Chat",
      "Classification/Extraction",
      "Summarization",
      "RAG/Q&A",
    ],
  },
];

const PROVIDER_EVIDENCE: Record<Provider, string> = {
  OpenAI: "https://developers.openai.com/api/docs/models",
  Anthropic: "https://platform.claude.com/docs/en/models/overview",
  "Google Gemini":
    "https://docs.cloud.google.com/gemini/platform/models/model-versions",
  Mistral: "https://docs.mistral.ai/models",
  DeepSeek: "https://www.deepseek.com/en/news/deepseek-v4-1-flash/",
  Groq: "https://console.groq.com/docs/models",
};

const TASK_TIER_OVERRIDES: Record<
  string,
  Partial<Record<TaskType, QualityTier>>
> = {
  // DeepSeek's December 2026 release notes report stronger coding-agent and
  // agentic benchmark results for V4.1 Flash. This remains provider-reported.
  "deepseek-flash": {
    Code: "frontier",
    "Agentic/Multi-step": "frontier",
  },
};

const MODEL_EVIDENCE: Record<string, string> = {
  "gpt-6.3-astra": "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
  "gpt-6.2-sol": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
  "gpt-6.1-terra": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
  "gpt-6-luna": "https://developers.openai.com/api/docs/models/gpt-6-luna",
  "gemini-4-carbon": "https://aistudio.google.com/docs/pricing#gemini-4-carbon",
  "gemini-4-neon": "https://aistudio.google.com/docs/pricing#gemini-4-neon",
  "mistral-large-4-0": "https://docs.mistral.ai/models/mistral-large-4-0",
  "mistral-small-4-0-26-03": "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
  "ministral-3b-2512": "https://docs.mistral.ai/models/ministral-3-3b-25-12",
  "deepseek-v4-pro": "https://api-docs.deepseek.com/news/news260813/",
  "deepseek-flash": "https://api-docs.deepseek.com/updates/",
  "openai/gpt-oss-120b": "https://console.groq.com/docs/model/openai/gpt-oss-120b",
  "openai/gpt-oss-20b": "https://console.groq.com/docs/model/openai/gpt-oss-20b",
};

/**
 * Build explicit per-task records from the provisional task support list.
 * The shared tier is an initial provider-guided judgment, not a benchmark
 * equivalence claim. Unsupported tasks have no classification and cannot be
 * used for a recommendation.
 */
export const MODEL_TIERS: ModelTier[] = [];

for (const candidate of MODEL_TIER_CANDIDATES) {
  const taskClassifications: Partial<Record<TaskType, TaskClassification>> = {};

  for (const task of candidate.supportedTasks) {
    const hasDeepSeekEvidence =
      candidate.modelId === "deepseek-flash" &&
      (task === "Code" || task === "Agentic/Multi-step");
    const tierOverride = TASK_TIER_OVERRIDES[candidate.modelId]?.[task];
    const evidenceUrl = MODEL_EVIDENCE[candidate.modelId];

    let explanation = `Provider documentation describes this model's capabilities; assigning it to ${task} is a preliminary engineering judgment, not an independent benchmark result.`;
    let confidence: ClassificationConfidence = "low";

    if (hasDeepSeekEvidence) {
      explanation = "DeepSeek's published V4.1 Flash update reports stronger coding-agent and agentic benchmark results than the earlier version; this is provider-reported evidence.";
      confidence = "medium";
    }

    taskClassifications[task] = {
      tier: tierOverride ?? candidate.tier,
      evidenceUrl: evidenceUrl ?? PROVIDER_EVIDENCE[candidate.provider],
      explanation,
      tradeOff: "Output quality may differ on your prompts. Validate with representative examples before switching.",
      confidence,
    };
  }

  MODEL_TIERS.push({ ...candidate, taskClassifications });
}
