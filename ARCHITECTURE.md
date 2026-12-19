# VALENCE architecture

## System diagram

```mermaid
flowchart TD
  User[Browser] --> Form[Editable workload form]
  Form -->|optional description| ExtractAPI[POST /api/extract-workload]
  ExtractAPI --> RateLimit[Supabase rate-limit RPC]
  ExtractAPI --> Budget[Supabase daily budget reserve]
  ExtractAPI --> Groq[Groq via OpenAI SDK]
  Groq --> ExtractAPI
  ExtractAPI --> Zod[Zod extraction schema]
  Zod --> Form
  Form -->|validated workloads| Engine[Deterministic TypeScript engine]
  Engine --> UI[Results dashboard]
  Form -->|save public report| ReportsAPI[POST /api/reports]
  ReportsAPI --> Engine
  ReportsAPI --> ReportsDB[(Supabase reports)]
  UI -->|email after results| LeadsAPI[POST /api/leads]
  LeadsAPI --> LeadsDB[(Supabase leads - private)]
  LeadsAPI --> Resend[Resend - optional]
  Share[Public /reports/id page] --> ReportsAPIRead[GET /api/reports/id]
  ReportsAPIRead --> ReportsDB
  Share --> OG[Dynamic Open Graph image]
  OG --> ReportsDB
```

## Data flow

1. The visitor describes one or more workloads in natural language or edits the manual form. Form values are stored locally in browser `localStorage` and validated with Zod before calculation.
2. The optional extraction endpoint checks request length, rate limit, and the shared daily spend cap before calling Groq. It asks for JSON only and validates the complete response. An error returns a message directing the visitor to the manual form.
3. The browser runs the deterministic TypeScript cost engine. The engine resolves provider prices by model, date, and applicable variant. It compares keeping the model, switching all traffic to a lower-cost eligible model, and (for selected task types) routing an assumed 30% share to a lightweight model.
4. For each scenario, caching savings apply to the non-batched share. Batch prices apply only to the batch-eligible share. The engine selects the lowest resulting estimate and exposes a per-lever breakdown.
5. After results appear, the browser can request a report ID. The server validates workloads and recomputes the portfolio before storing only workload and result data in `reports`.
6. Email, company, role, and spend band are written to a separate `leads` table. The public route reads only the report table. Resend delivery is attempted when configured; database capture remains saved if email delivery fails.

## Stack choices

- **Next.js App Router and React:** one project provides the browser interface, server route handlers, public report pages, metadata, and generated Open Graph images.
- **TypeScript strict mode:** keeps the pricing and calculation boundaries visible and supports code review by a beginner-to-intermediate developer.
- **Zod:** validates data crossing the browser, model, and API boundaries at runtime.
- **Supabase/PostgreSQL:** stores persistent reports and leads and supplies atomic database functions for shared rate-limit and budget checks.
- **OpenAI SDK with Groq:** retains the existing integration while changing only the compatible API base URL. The key stays on the server.
- **Resend REST API:** sends one transactional link email without adding another package.
- **Vitest, TypeScript, and ESLint:** test calculations, validate types, and identify code-quality issues.

## Cost and latency bounds

- The extraction endpoint rejects request bodies over 16 KB and descriptions over 5,000 characters.
- It allows 10 requests per IP hash per 15 minutes.
- Before the model call, it reserves the maximum estimated cost from the shared UTC-day budget. Input is reserved using UTF-8 byte length as a conservative token upper bound; output is reserved at the API completion-token maximum. If actual usage is present, the reservation is settled to actual usage. Missing usage or provider errors keep the full reservation charged. The limit is $5 per UTC day.
- If Supabase is missing, budget reservation fails, or the cap is reached, AI extraction is disabled with a manual-form fallback.
- The Groq request has a 20-second timeout, one attempt, and a 1,200-token output ceiling.
- Report creation is limited to 30 requests per IP hash per hour. Lead capture is limited to five per IP hash per hour.

## Handling 10,000 reports per day

For this scale I would keep the deterministic engine stateless and run it in horizontally scaled Next.js functions. I would add a connection pool if direct database connections were introduced, index the report primary key and lead creation time, configure retention and scheduled cleanup for expired report/rate-limit rows, and move email sending to a retryable queue. I would monitor database function latency, route error rates, AI reserved versus actual usage, and report creation volume. Rate limits and the daily budget must remain in a shared store; process-local counters are not sufficient for serverless instances.

## Security and privacy boundaries

- `SUPABASE_SECRET_KEY` (or the older `SUPABASE_SERVICE_ROLE_KEY`), `GROQ_API_KEY`, and `RESEND_API_KEY` are server-only environment variables.
- No table has anonymous row-level-security policies. Database access from this app uses the service-role key only in server modules.
- The report API accepts no contact fields. Public reports therefore do not contain email or company details.
- Rate-limit keys store a salted SHA-256 hash of the selected client address, not the raw address.
- Public report IDs are random UUIDs. They are unlisted rather than access-controlled; anyone holding a report URL can view its workloads and estimates.
- The SQL schema, permissions, and external service behavior still need deployment against a real Supabase project before production integration can be claimed as live.
