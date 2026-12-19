
import { z } from "zod";

export const TASK_TYPES = [
  "Chat",
  "Classification/Extraction",
  "Summarization",
  "Code",
  "RAG/Q&A",
  "Agentic/Multi-step",
] as const;

export const QUALITY_REQUIREMENTS = [
  "Frontier",
  "Good enough",
  "Cheapest that works",
] as const;

export const workloadSchema = z.object({
  provider: z.string().min(1, "Provider is required"),

  model: z.string().min(1, "Model name is required"),

  // These limits prevent accidental values from creating unrealistic totals.
  requestsPerMonth: z
    .number()
    .int()
    .min(0, "Requests cannot be negative")
    .max(1_000_000_000, "Requests per month cannot exceed 1 billion"),

  inputTokens: z
    .number()
    .int()
    .min(0, "Input tokens cannot be negative")
    .max(10_000_000, "Input tokens per request cannot exceed 10 million"),

  outputTokens: z
    .number()
    .int()
    .min(0, "Output tokens cannot be negative")
    .max(10_000_000, "Output tokens per request cannot exceed 10 million"),

  taskType: z.enum(TASK_TYPES),

  quality: z.enum(QUALITY_REQUIREMENTS),

  repeatedPrefixPercentage: z
    .number()
    .min(0, "Percentage cannot be below 0")
    .max(100, "Percentage cannot be above 100"),

  batchEligiblePercentage: z
    .number()
    .min(0, "Percentage cannot be below 0")
    .max(100, "Percentage cannot be above 100"),
});

export const workloadsSchema = z
  .array(workloadSchema)
  .min(1, "At least one workload is required")
  .max(25, "A report can contain up to 25 workloads");

export type Workload = z.infer<typeof workloadSchema>;
