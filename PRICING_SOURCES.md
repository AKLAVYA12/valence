# Pricing sources

**Catalogue checked:** 2026-12-19. Prices below are USD per million tokens. The application catalogue is `src/lib/pricing.ts`; every standard price and every supported cache/batch price links to an official provider page there.

## Per-model standard rates

| Provider / model | API model ID | Status | Input / output | Official price source |
|---|---|---|---:|---|
| OpenAI GPT-6.3 Astra | `gpt-6.3-astra` | Production | $8 / $40 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6.2 Sol | `gpt-6.2-sol` | Production | $2 / $10 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6.1 Terra | `gpt-6.1-terra` | Production | $1 / $5 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6 Luna | `gpt-6-luna` | Production | $0.10 / $0.50 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| Anthropic Claude Fable 5.2 | `claude-fable-5-2` | Production | $8 / $40 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic Claude Opus 5.5 | `claude-opus-5-5` | Production | $4 / $20 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic Claude Sonnet 5.5 | `claude-sonnet-5-5` | Production | $2 / $10 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Anthropic Claude Haiku 5.5 | `claude-haiku-5-5` | Production | $0.10 / $0.50 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Google Gemini 4 Carbon | `gemini-4-carbon` | Production | $4 / $20 | [Gemini API pricing](https://aistudio.google.com/docs/pricing#gemini-4-carbon) |
| Google Gemini 4 Neon | `gemini-4-neon` | Production | $3 / $15 | [Gemini API pricing](https://aistudio.google.com/docs/pricing#gemini-4-neon) |
| Google Gemini 3.8 Flash | `gemini-3.8-flash` | Production | $0.75 / $3.75 through 2026-12-31 | [Gemini API pricing](https://aistudio.google.com/docs/pricing) |
| Google Gemini 3.5 Flash-Lite | `gemini-3.5-flash-lite` | Production | $0.30 / $2.50 | [Gemini API pricing](https://aistudio.google.com/docs/pricing) |
| Mistral Large 4 | `mistral-large-4-0` | Preview | $0.70 / $2.10 | [Mistral pricing](https://docs.mistral.ai/inference/pricing) |
| Mistral Small 4 | `mistral-small-4-0-26-03` | Production | $0.15 / $0.60 | [Mistral pricing](https://docs.mistral.ai/inference/pricing) |
| Ministral 3 (3B) | `ministral-3b-2512` | Production | $0.10 / $0.10 | [Mistral pricing](https://docs.mistral.ai/inference/pricing) |
| DeepSeek V4 Pro | `deepseek-v4-pro` | Production | $1.32 / $3.96 peak default | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| DeepSeek V4.1 Flash | `deepseek-flash` | Production | $0.30 / $1.20 peak default | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/) |
| Groq GPT-OSS 120B | `openai/gpt-oss-120b` | Production | $0.33 / $0.71 | [Groq model pricing](https://console.groq.com/docs/model/openai/gpt-oss-120b) |
| Groq GPT-OSS 20B | `openai/gpt-oss-20b` | Production | $0.17 / $0.36 | [Groq model pricing](https://console.groq.com/docs/model/openai/gpt-oss-20b) |
| Groq Qwen 3.8 27B | `qwen/qwen3.8-27b` | Preview | $0.80 / $4.00 | [Groq model pricing](https://console.groq.com/docs/model/qwen/qwen3.8-27b) |

## Pricing rules encoded in the catalogue

- **OpenAI:** cached input and batch rates are taken from the pricing table. Astra, Sol, Terra, and Luna context variants are represented where the table provides different long-context rates. Batch processing uses the published batch rates.
- **Anthropic:** batch rates are half of standard token prices per provider docs. Explicit cache write durations and cache reads are separate. Haiku prompts over 100,000 input tokens use the long-prompt pricing variant, including its corresponding cache and batch rates.
- **Google Gemini:** the catalogue includes standard, cached-input, and batch prices. Gemini 3.8 Flash has a 2027-01-01 price variant. Gemini 4 Carbon and Neon have 2027-01-12 cache-write variants. The engine selects date variants by date; future prices are not applied early.
- **Mistral:** current published cached-input rates and the documented 50% batch discount are represented. Mistral Large 4 is marked Preview, so the recommender will not suggest it as a stable production replacement.
- **DeepSeek:** peak rates are the conservative default. Off-peak rates are represented as a time-dependent variant but the application does not apply them automatically because the form does not ask when work runs. The catalogue has no additional batch discount.
- **Groq:** standard token prices and the provider-published cached-input rates are used where listed. Qwen 3.8 27B is marked Preview and is excluded from recommendations.

## Important limitations

The workload form does not capture every factor on provider bills. Tool calls, regional/priority tiers, free-tier eligibility, retries, storage, and non-token charges can change actual cost. The result is a token-price estimate, not an invoice prediction. Pricing pages can change; re-check the URLs and `checkedAt` values before submission or deployment. Mistral Large 4 and Groq Qwen 3.8 27B are catalogued for current-workload entry but are not recommendation candidates while they are in Preview.
