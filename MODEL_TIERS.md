# VALENCE — Model Quality Tiers

**Last researched:** 2026-12-19  
**Status:** Initial research and provisional task-specific classifications

---

## 1. Purpose

VALENCE recommends alternative LLM models based on task requirements, quality expectations, and cost.

It must not recommend the cheapest model simply because it has the lowest price.

This document records:

- The models considered by VALENCE.
- Their official API model IDs.
- Their provisional quality tiers for different tasks.
- The evidence supporting each placement.
- The assumptions and limitations behind our recommendations.

The classifications are initial engineering judgments supported by provider documentation. They are not guarantees that a replacement model will achieve identical quality on every customer's workload.

---

## 2. Understanding the Quality Tiers

VALENCE uses three broad quality tiers.

### Tier 1 — Frontier

Models intended for demanding workloads requiring strong reasoning, complex instruction following, coding, or multi-step problem solving.

Typical use cases:
- Complex customer-support interactions.
- Difficult reasoning and analysis.
- Complex code generation.
- Long-running agentic workflows.
- Complex RAG applications.

### Tier 2 — Balanced

Models intended to provide a practical balance between capability, speed, and cost.

Typical use cases:
- General-purpose chat.
- Routine customer support.
- Summarisation.
- Standard classification and extraction.
- Moderate coding tasks.
- Standard RAG applications.

### Tier 3 — Lightweight

Smaller or cost-oriented models intended for high-volume, relatively simple workloads.

Typical use cases:
- Basic classification.
- Simple information extraction.
- Short summarisation.
- Routine text transformations.
- Simple and repetitive requests.

**Important:** A model's size, price, or provider marketing category does not independently establish its quality. Actual suitability depends on the task and must be checked against relevant evidence or workload-specific evaluations.

---

## 3. Model Inventory

The following inventory was researched using official provider documentation.

These are candidate models, not final optimization recommendations.

### 3.1 OpenAI

| Tier candidate | Model | API Model ID |
|---|---|---|
| Frontier | GPT-6.3 Astra | `gpt-6.3-astra` |
| Balanced | GPT-6.2 Sol | `gpt-6.2-sol` |
| Lightweight | GPT-6 Luna | `gpt-6-luna` |

Official documentation:

https://developers.openai.com/api/docs/models

https://developers.openai.com/api/docs/guides/model-selection

Provider guidance describes Astra as its flagship model for complex reasoning and coding, Sol as a balance between intelligence and cost, and Luna as a cost-sensitive model for high-volume work.

### 3.2 Anthropic

| Tier candidate | Model | API Model ID |
|---|---|---|
| Frontier | Claude Fable 5.2 | `claude-fable-5-2` |
| Frontier | Claude Opus 5.5 | `claude-opus-5-5` |
| Balanced | Claude Sonnet 5.5 | `claude-sonnet-5-5` |
| Lightweight | Claude Haiku 5.5 | `claude-haiku-5-5` |

Official documentation:

https://platform.claude.com/docs/en/models/overview

Provider guidance describes:
- Fable for demanding reasoning and long-horizon agentic work.
- Opus for long-running agentic coding and knowledge work.
- Sonnet for a combination of speed and intelligence.
- Haiku for high-volume, latency-sensitive workloads, including classification, extraction, and routing.

### 3.3 Google Gemini

| Tier candidate | Model | API Model ID |
|---|---|---|
| Frontier | Gemini 4 Argon | `gemini-4-argon` |
| Balanced | Gemini 3.8 Flash | `gemini-3.8-flash` |
| Lightweight | Gemini 3.5 Flash-Lite | `gemini-3.5-flash-lite` |

Official documentation:

https://docs.cloud.google.com/gemini/platform/models/model-versions

The model lifecycle documentation identifies these model IDs and their release and retirement information.

The Flash and Flash-Lite models are considered lower-cost candidate alternatives for evaluation. Their actual suitability must be established per task.

### 3.4 Mistral

| Tier candidate | Model | API Model ID |
|---|---|---|
| Frontier | Mistral Large 4 | `mistral-large-4-0` |
| Balanced | Mistral Small 4 | `mistral-small-2603` |
| Lightweight | Ministral 3 (3B) | `ministral-3b-2512` |

Official documentation:

https://docs.mistral.ai/models

https://docs.mistral.ai/models/mistral-large-4-0

https://docs.mistral.ai/models/mistral-small-4-0-26-03/

https://docs.mistral.ai/models/ministral-3-3b-25-12

Mistral Large 4 is positioned for demanding agentic coding and other advanced workloads. Mistral Small 4 combines instruction, reasoning, and coding capabilities. Ministral 3 (3B) is the smallest model in its Ministral 3 family.

### 3.5 DeepSeek

| Tier candidate | Model | API Model ID |
|---|---|---|
| Frontier | DeepSeek V4 Pro | `deepseek-v4-pro` |
| Balanced | DeepSeek V4.1 Flash | `deepseek-flash` |
| Lightweight | Not verified | Not available in current documented shortlist |

Official documentation:

https://api-docs.deepseek.com/quick_start/pricing/

The current official API pricing documentation identifies two distinct model offerings:

- `deepseek-v4-pro`
- `deepseek-flash`, currently served by DeepSeek-V4.1-Flash-1214.

Older aliases are not counted as separate models if they resolve to the same underlying model.

**Requirement gap:** The assignment requests flagship, mid-tier, and smallest model options within each provider. We have not verified a third distinct DeepSeek API model. We will investigate this separately rather than inventing a model or counting aliases as different models.

### 3.6 Groq — Hosted Open-Weight Models

Groq is included as our hosted open-weight model provider.

| Tier candidate | Model | API Model ID | Availability |
|---|---|---|---|
| Frontier | GPT-OSS 120B | `openai/gpt-oss-120b` | Production |
| Balanced | Qwen 3.8 27B | `qwen/qwen3.8-27b` | Preview |
| Lightweight | GPT-OSS 20B | `openai/gpt-oss-20b` | Production |

Official documentation:

https://console.groq.com/docs/models

https://console.groq.com/docs/model/openai/gpt-oss-120b

https://console.groq.com/docs/model/qwen/qwen3.8-27b

https://console.groq.com/docs/model/openai/gpt-oss-20b

These models are served through Groq infrastructure. Their original model creators are OpenAI and Alibaba, not Groq.

Qwen 3.8 27B is marked Preview. It must not be treated as equivalent to a stable production model.

---

## 4. Task-Specific Quality Classifications

The following classifications are provisional candidate groups.

They use provider documentation and model capabilities as initial evidence. They are not universal cross-provider rankings.

### 4.1 Chat

**Frontier candidates**

- GPT-6.3 Astra
- Claude Fable 5.2
- Claude Opus 5.5
- Gemini 4 Argon
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Gemini 3.8 Flash
- Mistral Small 4
- DeepSeek Flash
- Qwen 3.8 27B (Preview)

**Lightweight candidates**

- GPT-6 Luna
- Claude Haiku 5.5
- Gemini 3.5 Flash-Lite
- Ministral 3 (3B)
- GPT-OSS 20B

**Reasoning:**

General chat varies significantly in complexity. Simple FAQ responses may work well with lightweight models, while conversations involving complex instructions, reasoning, or long context may require stronger models.

The tier assignment is a starting point. Actual recommendation must consider the user's task complexity and quality requirement.

### 4.2 Classification and Extraction

**Frontier candidates**

- GPT-6.3 Astra
- Claude Fable 5.2
- Gemini 4 Argon
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Gemini 3.8 Flash
- Mistral Small 4
- DeepSeek Flash
- Qwen 3.8 27B (Preview)

**Lightweight candidates**

- GPT-6 Luna
- Claude Haiku 5.5
- Gemini 3.5 Flash-Lite
- Ministral 3 (3B)
- GPT-OSS 20B

**Evidence and reasoning:**

Anthropic explicitly identifies Haiku as suitable for high-volume classification and extraction.

OpenAI identifies Luna as suitable for frequent, bounded tasks such as extraction and triage.

Mistral Small 4 supports structured outputs.

DeepSeek documents JSON output support.

Groq documents JSON Object Mode and JSON Schema Mode for its GPT-OSS and Qwen models.

These capabilities make the lightweight and balanced candidates worth evaluating first for simple structured workloads.

Official sources:

https://platform.claude.com/docs/en/models/overview

https://developers.openai.com/api/docs/guides/model-selection

https://docs.mistral.ai/models/mistral-small-4-0-26-03/

https://api-docs.deepseek.com/quick_start/pricing/

https://console.groq.com/docs/models

**Human judgment:** A model supporting JSON output is not automatically accurate. We must measure field-level correctness, missing fields, incorrect values, and schema validity before recommending it.

### 4.3 Summarisation

**Frontier candidates**

- GPT-6.3 Astra
- Claude Fable 5.2
- Claude Opus 5.5
- Gemini 4 Argon
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Gemini 3.8 Flash
- Mistral Small 4
- DeepSeek Flash
- Qwen 3.8 27B (Preview)

**Lightweight candidates**

- GPT-6 Luna
- Claude Haiku 5.5
- Gemini 3.5 Flash-Lite
- Ministral 3 (3B)
- GPT-OSS 20B

**Reasoning:**

Short and repetitive summaries may be handled by smaller models. Long documents, technical reports, and summaries requiring careful preservation of details may need stronger models.

We must evaluate factual consistency and information coverage, not just whether a summary sounds fluent.

### 4.4 Code Generation

**Frontier candidates**

- GPT-6.3 Astra
- Claude Opus 5.5
- Claude Fable 5.2
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B
- Qwen 3.8 27B (Preview)

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Mistral Small 4
- Gemini 3.8 Flash

**Lightweight candidates**

No automatic lightweight recommendation is enabled initially.

Smaller models may be evaluated for simple boilerplate, code formatting, and narrowly scoped edits, but they must pass task-specific tests first.

**Evidence and reasoning:**

OpenAI positions Astra for complex coding and Sol for everyday coding tasks.

Anthropic positions Opus for long-running agentic coding and Sonnet for a strong balance of speed and intelligence.

Mistral positions Large 4 for advanced agentic coding.

Mistral Small 4 combines instruction, reasoning, and coding capabilities.

Official sources:

https://developers.openai.com/api/docs/guides/model-selection

https://platform.claude.com/docs/en/models/overview

https://docs.mistral.ai/models/mistral-large-4-0

https://docs.mistral.ai/models/mistral-small-4-0-26-03/

**Human judgment:** Code generation requires actual correctness checks. Benchmark reputation alone cannot guarantee that a replacement model will produce correct code for a particular application.

### 4.5 RAG / Q&A

**Frontier candidates**

- GPT-6.3 Astra
- Claude Fable 5.2
- Claude Opus 5.5
- Gemini 4 Argon
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Gemini 3.8 Flash
- Mistral Small 4
- DeepSeek Flash
- Qwen 3.8 27B (Preview)

**Lightweight candidates**

- GPT-6 Luna
- Claude Haiku 5.5
- Gemini 3.5 Flash-Lite
- Ministral 3 (3B)
- GPT-OSS 20B

Lightweight candidates are limited to simple FAQ-style questions and shorter contexts until validated.

**Reasoning:**

RAG quality depends on retrieving relevant information, using the supplied context correctly, and avoiding unsupported answers.

Mistral documents include Document Q&A support for its Large 4 and Small 4 models.

DeepSeek documents long-context support and tool capabilities.

These capabilities make the models candidates for RAG evaluation, but do not prove that their answers are grounded or factually correct.

Official sources:

https://docs.mistral.ai/models/mistral-large-4-0

https://docs.mistral.ai/models/mistral-small-4-0-26-03/

https://api-docs.deepseek.com/quick_start/pricing/

**Human judgment:** We must evaluate retrieval relevance, groundedness, factual correctness, and handling of questions that cannot be answered from the supplied documents.

### 4.6 Agentic / Multi-step Workflows

**Frontier candidates**

- GPT-6.3 Astra
- Claude Fable 5.2
- Claude Opus 5.5
- Gemini 4 Argon
- Mistral Large 4
- DeepSeek V4 Pro
- GPT-OSS 120B
- Qwen 3.8 27B (Preview)

**Balanced candidates**

- GPT-6.2 Sol
- Claude Sonnet 5.5
- Gemini 3.8 Flash
- Mistral Small 4
- DeepSeek Flash

**Lightweight candidates**

No automatic lightweight recommendation is enabled initially.

**Reasoning:**

Agentic workloads can involve multiple model calls, tool execution, decisions, and intermediate results. A cheap model that performs well on a single prompt may still fail at a multi-step workflow.

Anthropic identifies Fable for long-horizon agentic work and Opus for long-running agentic coding and knowledge work.

Mistral positions Large 4 for agentic coding and supports tool-related capabilities.

DeepSeek documents tool-call support.

Groq documents tool-use capabilities for GPT-OSS and Qwen models.

Official sources:

https://platform.claude.com/docs/en/models/overview

https://docs.mistral.ai/models/mistral-large-4-0

https://api-docs.deepseek.com/quick_start/pricing/

https://console.groq.com/docs/models

**Human judgment:** Agentic recommendations require testing complete workflow success, not just individual model responses.

---

## 5. How VALENCE Uses These Tiers

The user's quality requirement determines which candidate models the optimization engine may consider.

### Must stay frontier

Only models in the Frontier candidate group are considered.

VALENCE must not recommend downgrading to a Balanced or Lightweight candidate.

### Good enough is fine

Balanced and Frontier candidates may be considered.

The engine can recommend a cheaper Balanced candidate when its task-specific evidence is sufficient.

### Cheapest that works

Candidates from all three tiers may be considered.

The optimization engine should select the least expensive eligible model, but only when it meets the configured task-specific quality requirements.

If there is insufficient evidence to establish suitability, VALENCE must not present the model as a confirmed replacement.

---

## 6. How We Will Evaluate Models Properly

Provider marketing descriptions and public benchmarks provide an initial research basis. They do not replace task-specific evaluation.

VALENCE should eventually use representative test cases for each task.

### Classification and Extraction

Measure:
- Exact-match accuracy.
- Field-level precision and recall.
- Missing-field rate.
- Incorrect-field rate.
- Valid structured-output rate.

### Chat

Measure:
- Instruction-following accuracy.
- Answer correctness.
- User preference or human evaluation.
- Latency.

### Summarisation

Measure:
- Factual consistency.
- Important-information coverage.
- Hallucination rate.
- Summary usefulness.

### Code Generation

Measure:
- Tests passed.
- Correctness.
- Compilation or execution success.
- Regression rate.

### RAG / Q&A

Measure:
- Retrieval relevance.
- Answer correctness.
- Groundedness.
- Unsupported-claim rate.

### Agentic / Multi-step

Measure:
- Task completion rate.
- Tool-call correctness.
- Number of failed steps.
- Total cost per successful task.

Where relevant, public resources include:

- LMSYS Chatbot Arena: https://lmarena.ai/leaderboard
- SWE-bench: https://www.swebench.com/
- LiveCodeBench: https://livecodebench.github.io/leaderboard.html
- Berkeley Function Calling Leaderboard: https://gorilla.cs.berkeley.edu/leaderboard.html
- Ragas evaluation metrics: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/

A benchmark must be relevant to the task being evaluated. A coding leaderboard cannot establish that a model is better at customer-support classification.

---

## 7. Assumptions and Limitations

1. Model availability and API identifiers can change. The inventory must be checked before each submission or pricing refresh.

2. Model tiers are task-specific. A model suitable for summarisation may not be suitable for code generation.

3. Provider descriptions are useful evidence, but they are not independent comparative evaluations.

4. Preview models are not treated as stable production recommendations.

5. DeepSeek currently has only two distinct model entries in our verified API shortlist. We will not count aliases as separate models.

6. Groq is the serving provider for the listed open-weight candidates. The original model creators are separate from the hosting provider.

7. Price is not a quality measure. The pricing catalogue will be maintained separately in `src/lib/pricing.ts`.

8. No model recommendation guarantees equivalent output quality. Customers should validate recommendations against their own representative workloads.

9. If an alternative cannot be justified, VALENCE should retain the current model and report that no defensible downgrade is available.

---

## 8. Sources

All sources below are official provider documentation unless explicitly identified as public evaluation resources.

### OpenAI
- https://developers.openai.com/api/docs/models
- https://developers.openai.com/api/docs/guides/model-selection

### Anthropic
- https://platform.claude.com/docs/en/models/overview
- https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions

### Google
- https://docs.cloud.google.com/gemini/platform/models/model-versions

### Mistral
- https://docs.mistral.ai/models
- https://docs.mistral.ai/models/mistral-large-4-0
- https://docs.mistral.ai/models/mistral-small-4-0-26-03/
- https://docs.mistral.ai/models/ministral-3-3b-25-12

### DeepSeek
- https://api-docs.deepseek.com/quick_start/pricing/

### Groq
- https://console.groq.com/docs/models
- https://console.groq.com/docs/model/openai/gpt-oss-120b
- https://console.groq.com/docs/model/qwen/qwen3.8-27b
- https://console.groq.com/docs/model/openai/gpt-oss-20b

### Public Evaluation Resources
- https://lmarena.ai/leaderboard
- https://www.swebench.com/
- https://livecodebench.github.io/leaderboard.html
- https://gorilla.cs.berkeley.edu/leaderboard.html
- https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/

---

## 9. Final Recommendation Policy

VALENCE will prioritize quality suitability before price optimization.

The decision process is:

1. Identify the user's workload type.
2. Identify the user's quality requirement.
3. Retrieve eligible candidate models from this document.
4. Exclude models that do not meet the quality requirement.
5. Compare eligible candidates using verified pricing.
6. Calculate the potential cost difference.
7. Explain the quality trade-off and assumptions.
8. Avoid recommending an alternative when sufficient evidence is unavailable.

**Core principle: VALENCE should recommend the cheapest model that can reasonably handle the task—not simply the cheapest model in the catalogue.**