# Model tiers and recommendation evidence

**Reviewed:** 2026-12-19

## What the tiers mean

These tiers are screening labels for VALENCE's cost comparison. They are not claims that two models produce equal answers. The source links below support model identity and provider-described capabilities. Except where a provider reports a task benchmark, placing a model into one of our task groups is an engineering judgment. No VALENCE workload evaluation has been run yet, so those classifications carry **low confidence** and users should test representative prompts before changing production traffic.

- **Frontier:** use as a candidate for demanding or broad workloads.
- **Balanced:** use as a candidate for ordinary production workloads where capability and cost both matter.
- **Lightweight:** use as a candidate for simple, high-volume workloads.

The engine stores a separate classification object for every supported model/task pair in `src/lib/modelTiers.ts`. Tasks absent from a model's list are not recommended. The quality setting filters candidates before the engine compares prices. The engine also excludes any model whose pricing status is not `production`.

## Task classifications

Task abbreviations: **CH** chat, **CL** classification/extraction, **SU** summarisation, **CO** code, **RQ** RAG/Q&A, **AG** agentic/multi-step.

| Provider | Model ID | Task tiers (task: tier) | Evidence |
|---|---|---|---|
| OpenAI | `gpt-6.3-astra` | CH/CL/SU/CO/RQ/AG: frontier | [Model overview](https://developers.openai.com/api/docs/models/gpt-6.3-astra) |
| OpenAI | `gpt-6.2-sol` | CH/CL/SU/CO/RQ/AG: balanced | [Model overview](https://developers.openai.com/api/docs/models/gpt-6.2-sol) |
| OpenAI | `gpt-6.1-terra` | CH/CL/SU/CO/RQ: balanced | [Model overview](https://developers.openai.com/api/docs/models/gpt-6.1-terra) |
| OpenAI | `gpt-6-luna` | CH/CL/SU/RQ: lightweight | [Model overview](https://developers.openai.com/api/docs/models/gpt-6-luna) |
| Anthropic | `claude-fable-5-2` | CH/CL/SU/CO/RQ/AG: frontier | [Model overview](https://platform.claude.com/docs/en/models/overview) |
| Anthropic | `claude-opus-5-5` | CH/CL/SU/CO/RQ/AG: frontier | [Model overview](https://platform.claude.com/docs/en/models/overview) |
| Anthropic | `claude-sonnet-5-5` | CH/CL/SU/CO/RQ/AG: balanced | [Model overview](https://platform.claude.com/docs/en/models/overview) |
| Anthropic | `claude-haiku-5-5` | CH/CL/SU/RQ: lightweight | [Model overview](https://platform.claude.com/docs/en/models/overview) |
| Google Gemini | `gemini-4-carbon` | CH/CL/SU/CO/RQ/AG: frontier | [Pricing and model description](https://aistudio.google.com/docs/pricing#gemini-4-carbon) |
| Google Gemini | `gemini-4-neon` | CH/CL/SU/CO/RQ/AG: frontier | [Pricing and model description](https://aistudio.google.com/docs/pricing#gemini-4-neon) |
| Google Gemini | `gemini-3.8-flash` | CH/CL/SU/CO/RQ/AG: balanced | [Model lifecycle](https://docs.cloud.google.com/gemini/platform/models/model-versions) |
| Google Gemini | `gemini-3.5-flash-lite` | CH/CL/SU/RQ: lightweight | [Model lifecycle](https://docs.cloud.google.com/gemini/platform/models/model-versions) |
| Mistral | `mistral-large-4-0` | CH/CL/SU/CO/RQ/AG: frontier* | [Model overview](https://docs.mistral.ai/models/mistral-large-4-0) |
| Mistral | `mistral-small-4-0-26-03` | CH/CL/SU/CO/RQ/AG: balanced | [Model overview](https://docs.mistral.ai/models/mistral-small-4-0-26-03) |
| Mistral | `ministral-3b-2512` | CH/CL/SU/RQ: lightweight | [Model overview](https://docs.mistral.ai/models/ministral-3-3b-25-12) |
| DeepSeek | `deepseek-v4-pro` | CH/CL/SU/CO/RQ/AG: frontier | [V4 Pro release](https://api-docs.deepseek.com/news/news260813/) |
| DeepSeek | `deepseek-flash` | CH/CL/SU/RQ: balanced; CO/AG: frontier** | [API updates and benchmarks](https://api-docs.deepseek.com/updates/) |
| Groq (hosted OpenAI weights) | `openai/gpt-oss-120b` | CH/CL/SU/CO/RQ/AG: frontier | [Groq model card](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| Groq (hosted OpenAI weights) | `openai/gpt-oss-20b` | CH/CL/SU/RQ: lightweight | [Groq model card](https://console.groq.com/docs/model/openai/gpt-oss-20b) |
| Groq (hosted Qwen weights) | `qwen/qwen3.8-27b` | CH/CL/SU/CO/RQ/AG: balanced* | [Groq model card](https://console.groq.com/docs/model/qwen/qwen3.8-27b) |

\* Listed for context, but not used as a recommendation while the pricing catalogue marks the model preview. **DeepSeek's code and agentic classifications use provider-reported benchmark comparisons. Treat them as provisional, not independent verification.**

## Judgment and limitations

Provider terms such as “flagship,” “fast,” or “efficient” do not establish quality parity. The broad task assignments are deliberately low-confidence starting points, not a cross-provider ranking. A model tier also does not account for prompt design, tool configuration, latency, output length, safety behavior, or the cost of retries.

Before switching a production workload, build a representative evaluation set and compare task success, field-level accuracy for extraction, groundedness for RAG, tests passed for code, and end-to-end success for agents. Keep the current model if an alternative cannot meet the workload's quality bar. Do not interpret the lowest estimated dollar amount as a quality recommendation.
