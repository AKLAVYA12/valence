import { z } from "zod";
import { workloadSchema } from "./workloadSchema";

export const inferredFieldSchema = z.enum([
  "provider",
  "model",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "repeatedPrefixPercentage",
  "batchEligiblePercentage",
]);

export const workloadExtractionSchema = z.object({
  workload: workloadSchema,
  inferredFields: z.array(inferredFieldSchema).max(9),
});

export type WorkloadExtraction = z.infer<typeof workloadExtractionSchema>;
