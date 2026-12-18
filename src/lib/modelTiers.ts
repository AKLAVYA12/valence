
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
  tier: QualityTier;
  supportedTasks: TaskType[];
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

export const MODEL_TIERS: ModelTier[] = [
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
    modelId: "ministral-3-3b-25-12",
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
