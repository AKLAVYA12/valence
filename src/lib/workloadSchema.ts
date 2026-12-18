
import { z } from "zod";

export const workloadSchema = z.object({
  provider: z.string().min(1, "Provider is required"),

  model: z.string().min(1, "Model name is required"),

  requestsPerMonth: z.number().min(0, "Requests cannot be negative"),

  inputTokens: z.number().min(0, "Input tokens cannot be negative"),

  outputTokens: z.number().min(0, "Output tokens cannot be negative"),

  taskType: z.string().min(1, "Task type is required"),

  quality: z.string().min(1, "Quality requirement is required"),

  repeatedPrefixPercentage: z
    .number()
    .min(0, "Percentage cannot be below 0")
    .max(100, "Percentage cannot be above 100"),

  batchEligiblePercentage: z
    .number()
    .min(0, "Percentage cannot be below 0")
    .max(100, "Percentage cannot be above 100"),
});

export const workloadsSchema = z.array(workloadSchema).min(1, "At least one workload is required");

export type Workload = z.infer<typeof workloadSchema>;
