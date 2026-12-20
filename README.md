# VALENCE

VALENCE is an LLM cost optimizer for engineers and founders who want to understand their model spend and compare deterministic cost-saving scenarios. Enter one or more workloads manually, or use an optional AI extraction step to prefill an editable form.

## Screenshots and demo

The last deployment URL recorded for this project is [https://valence-green.vercel.app](https://valence-green.vercel.app); check that it is reachable when submitting. Three product screenshots and a demo video link are still needed. The mobile Lighthouse check is recorded below. Do not use mock results as product evidence.

### Mobile Lighthouse check

PageSpeed Insights ran Lighthouse **13.8.0** against the live URL on **2026-12-20 at 12:54 PM GMT+5:30**, using its emulated Moto G Power and slow 4G settings.

| Category | Score | Assignment target |
|---|---:|---:|
| Performance | 100 | 85 |
| Accessibility | 100 | 90 |
| Best Practices | 100 | 90 |

[Open the saved PageSpeed report](https://pagespeed.web.dev/analysis/https-valence-green-vercel-app/kqqknygifkqujhakqlc4br?form_factor=mobile). PageSpeed reported no real-user field data. These are scores from one lab run; scores can vary, and the automated Accessibility score does not replace manual checks.

![Mobile Lighthouse scores for the live VALENCE deployment](screenshots/lighthouse-mobile.png)

## Quick start

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`. The manual calculator works without external credentials. AI extraction, saved reports, share links, database rate limits, daily AI budget limits, lead storage, and transactional emails require the server configuration below.

## Beginner project guide

[`PROJECT_GUIDE.md`](PROJECT_GUIDE.md) explains the project from the first user action through the browser, API routes, validation, calculation modules, Supabase, tests, and deployment. Downloadable Word and PDF copies are included in the repository root as `VALENCE_PROJECT_GUIDE.docx` and `VALENCE_PROJECT_GUIDE.pdf`.

The assignment's 14 root Markdown records are present: `README.md`, `ARCHITECTURE.md`, `DEVLOG.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, and `METRICS.md`. File presence does not mean all personal submission evidence is complete; see the notes above and the student-owned sections in the logs.

Copy `.env.example` to `.env.local` and set values on the server only:

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Server-side workload extraction. Never expose this in a `NEXT_PUBLIC_` variable. |
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_SECRET_KEY` | Server-only Supabase secret API key for reports, leads, rate limits, and daily budget accounting. A legacy `SUPABASE_SERVICE_ROLE_KEY` JWT is also accepted for existing setups. |
| `RATE_LIMIT_HASH_SALT` | Random secret used to hash client IPs before storing rate-limit keys. |
| `RESEND_API_KEY` | Optional Resend transactional email API key. |
| `RESEND_FROM_EMAIL` | Verified sender address used by Resend. |
| `APP_BASE_URL` | Canonical deployed origin used to build email links, such as `https://example.com`. |

For database-backed features, run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL editor. Without Supabase, the manual calculator remains available and the API returns a clear unavailable response instead of pretending reports or limits were saved.

## Checks

```powershell
npx vitest run
npx tsc --noEmit
npx eslint src
npm run build
```

## Decisions

1. The LLM only extracts form fields. Zod validates its response; all costs and recommendations are deterministic TypeScript.
2. Models and prices live in a separate catalogue so the calculation code does not contain duplicated rates.
3. Prompt caching applies only to non-batched traffic; the same request cannot receive both savings in the displayed estimate.
4. Routing uses an explicitly documented 30% assumed traffic split and is compared against full-model alternatives.
5. Supabase REST is called with `fetch` from server modules, avoiding an extra SDK dependency and keeping the service-role key off the client.

## Deployment

The app is built for Vercel or another Node.js host. Add environment variables in the host's server settings, run the SQL schema, and deploy. The last recorded production URL is [https://valence-green.vercel.app](https://valence-green.vercel.app). Reachability and the required mobile Lighthouse scores still need a fresh submission-time check.

## Current status

The manual calculator, editable AI intake, deterministic cost engine, model alternatives, report routes, privacy-separated lead storage, database-backed rate limiting, daily AI budget cap, transactional email route, and dynamic Open Graph image are implemented. External database and email behavior cannot be exercised until credentials are configured. Three genuine customer conversations, a demo recording, deployment checks, and complete submission evidence must be supplied before this is described as submission-ready.
