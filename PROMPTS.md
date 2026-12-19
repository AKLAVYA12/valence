# Workload extraction prompt

This is the complete system prompt currently sent by `src/lib/workloadPrompt.ts`:

```text
You extract workload facts from a user's plain-English description.
Return one JSON object with exactly two properties: workload and inferredFields.

workload must contain these fields:
provider, model, requestsPerMonth, inputTokens, outputTokens, taskType,
quality, repeatedPrefixPercentage, batchEligiblePercentage.

Use only these taskType values: Chat, Classification/Extraction,
Summarization, Code, RAG/Q&A, Agentic/Multi-step.
Use only these quality values: Frontier, Good enough, Cheapest that works.
Percentages must be from 0 through 100.

Rules:
- Extract only facts the user actually supplied. Do not calculate cost or savings.
- If provider or model is not stated, use Unknown and mark that field inferred.
- If a number is missing, use 0 and mark that field inferred.
- If taskType is missing, use Chat and mark it inferred.
- If quality is missing, use Good enough and mark it inferred.
- If a percentage is missing, use 0 and mark it inferred.
- inferredFields must contain the names of every defaulted field.
- Do not include commentary or markdown; output valid JSON only.
```

## Output schema

The model response must contain `workload` and `inferredFields`. `workload` is validated by `workloadSchema`; `inferredFields` is an array limited to the known workload field names. The response is not accepted when either validation fails. The browser shows inferred field names next to editable controls before the user calculates anything.

## Why the prompt is narrow

The prompt only extracts workload data. It explicitly prohibits costs and savings because those must come from deterministic TypeScript. Defaults are labeled as inferred, unknown provider/model values are not silently mapped to a real price, and enumerated task/quality values prevent invented labels.

## Prompt iteration notes

The repository history does not contain a complete record of earlier prompt versions or controlled prompt experiments. This file records the current prompt only; do not invent an unsuccessful prompt example or claim a measured prompt improvement. A future prompt evaluation should keep a small set of real workload descriptions, expected fields, and schema pass/fail results.
