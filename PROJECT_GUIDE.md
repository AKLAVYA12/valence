# VALENCE Project Guide

**Beginner-level, file-by-file technical walkthrough**

This guide describes the repository as checked on 2026-12-19. It explains each source file, the user-to-server data paths, the pricing math, validation, security boundaries, tests, and deployment. A source excerpt is shortened for teaching; read the full source file for complete context.

## Guide map
- How to use this guide
- What VALENCE does
- The architecture in one picture
- How to run the project
- Following one manual calculation
- Following AI intake
- Validation and TypeScript
- Pricing and the cost formula
- Understanding the optimization result
- Reports, leads, and email
- Security in plain language
- Tests and what they prove
- Deployment and GitHub Actions
- Source file walkthroughs
  - `src/app/api/extract-workload/route.ts`
  - `src/app/api/leads/route.ts`
  - `src/app/api/reports/[id]/route.ts`
  - `src/app/api/reports/route.ts`
  - `src/lib/baseCost.test.ts`
  - `src/lib/baseCost.ts`
  - `src/lib/batchOptimization.test.ts`
  - `src/lib/batchOptimization.ts`
  - `src/lib/meterlineCapacity.test.ts`
  - `src/lib/meterlineCapacity.ts`
  - `src/lib/modelDowngrade.test.ts`
  - `src/lib/modelDowngrade.ts`
  - `src/lib/modelTiers.ts`
  - `src/lib/optimizationEngine.test.ts`
  - `src/lib/optimizationEngine.ts`
  - `src/lib/portfolioEngine.test.ts`
  - `src/lib/portfolioEngine.ts`
  - `src/lib/pricing.ts`
  - `src/lib/promptCaching.test.ts`
  - `src/lib/promptCaching.ts`
  - `src/lib/sanity.test.ts`
  - `src/lib/sanity.ts`
  - `src/lib/server/apiProtection.ts`
  - `src/lib/server/supabase.ts`
  - `src/lib/workloadExtractionSchema.test.ts`
  - `src/lib/workloadExtractionSchema.ts`
  - `src/lib/workloadPrompt.ts`
  - `src/lib/workloadSchema.ts`
  - `src/app/layout.tsx`
  - `src/app/page.tsx`
  - `src/app/reports/[id]/opengraph-image.tsx`
  - `src/app/reports/[id]/page.tsx`
  - `src/Components/DescriptionInput.tsx`
  - `src/Components/LeadCapture.tsx`
  - `src/Components/ResultsDashboard.tsx`
  - `src/Components/WorkloadForm.tsx`
  - `src/app/globals.css`

## How to use this guide

This is a slow, file-by-file tour of VALENCE for a learner who wants to inspect the whole project. Read it in order the first time. Later, use the contents list to jump to a feature. Keep the repository open beside the guide and compare the example snippets with the real source. A snippet is a teaching excerpt; the source file remains the authority if an excerpt is shortened. The app has a browser side, server routes, calculation modules, external services, SQL, tests, and deployment configuration. Those parts have different jobs, so the guide explains the hand-offs rather than treating the project as one large block of code.

While reading, mark unfamiliar words and follow one data value at a time. For example, start with requestsPerMonth in the form, watch it pass through validation, then find where it is multiplied by tokens per request in the cost engine. This is a practical way to learn a codebase: begin at the visible input and trace its value toward the final result.

## What VALENCE does

VALENCE estimates monthly LLM cost from workload inputs. A workload is a group of requests that use one provider and model for one kind of task. The user supplies monthly requests, average input and output tokens, task category, a quality preference, repeated-prefix share, and batch-eligible share. The app applies the catalogue rates to those assumptions and compares selected savings scenarios. It can also ask an LLM to fill the fields from plain English, but that is only a convenience step.

The result is an estimate, not a bill and not a promise of equal model quality. Prices and model availability can change. Recommendation labels use provider documentation and engineering judgment; they are not independent benchmark results. The interface says this because a lower price alone does not prove that another model suits a user's prompts.

## The architecture in one picture

The browser renders React components from the Next.js App Router. The home page owns the current form and result state. It calls local TypeScript functions for deterministic calculations. For optional AI extraction, it sends a request to a Next.js route handler. That server route validates the request, calls Groq using the OpenAI client, validates the returned JSON, and sends safe form data back to the browser. For saved reports and lead entries, server routes call Supabase through a small server-only fetch module. A SQL file creates the tables and protected database functions.

This separation is a safety and learning boundary. The browser can show forms and results. It must not receive private API keys. Validation runs where external data enters. Pricing and calculation rules have their own modules and tests. The UI can change without rewriting the formulas, and the AI extraction prompt can change without making AI responsible for price math.

## How to run the project

From the repository folder, run npm ci to install the exact dependency versions recorded in the lockfile. Then run npm run dev and open the local address printed in the terminal. The manual calculator does not need provider credentials. The AI, database storage, rate limiting, daily AI budget, and email need server environment variables and the SQL schema. The .env.example file lists the variable names. A real .env.local belongs only on the developer's computer and is ignored by Git.

npm run build checks that Next.js can compile a production version. npm test runs Vitest. npx tsc --noEmit checks TypeScript without producing files. npx eslint src checks the source code rules. These checks answer different questions. None of them sends a real email or proves that production credentials are valid.

## Following one manual calculation

The user edits the WorkloadForm fields and presses Calculate. The form uses workloadsSchema.safeParse to reject invalid data before submitting. The page receives an array of typed Workload objects. calculatePortfolioResults calls the baseline, optimization, and Meterline functions for each item, stores one line per workload, then adds the line totals. ResultsDashboard formats the numbers and displays the recommendation. A report save is a separate request; it does not make the local calculation happen.

This sequence is useful for debugging. If a number is wrong, check the value displayed in the form, inspect the parsed Workload, test calculateBaselineCost for that workload, and then inspect the portfolio aggregation. This narrows a problem to the layer where it begins instead of changing the whole application at once.

## Following AI intake

DescriptionInput sends the user's text to /api/extract-workload. The server checks the request size and description length, verifies server configuration, applies rate limiting, and reserves part of the shared daily AI budget before it makes a paid provider call. It asks Groq for JSON and validates the returned object with workloadExtractionSchema. The page copies that result into the editable manual form. The user can inspect and correct inferred fields before calculating.

The model is not trusted to return correct data just because it returned valid JSON. Zod checks the shape and allowed values, not whether the user's description was interpreted perfectly. The form remains editable and the user decides when to calculate. If the AI service is missing or fails, the manual form remains the fallback.

## Validation and TypeScript

TypeScript checks source relationships while code is being built. It can catch a function that expects a number but receives a string. It cannot check every value sent over the network at runtime. Zod schemas do that runtime job. safeParse returns a success result or a list of validation issues rather than throwing for ordinary bad input. workloadSchema describes one item; workloadsSchema describes an array with at least one and no more than 25 items.

Request counts and token counts are whole numbers with upper bounds. Percentages stay from zero through 100. These rules keep the browser and API in agreement and prevent accidental giant inputs. The AI response uses the same workload schema as the manual form, so both paths follow one set of rules.

## Pricing and the cost formula

The pricing catalogue stores providers, display names, model IDs, rates, sources, dates, and optional pricing variants. Rates are expressed in dollars per million tokens. The baseline engine first finds the catalogue entry, then selects a date- and context-applicable variant. It calculates monthly input tokens as requests per month times average input tokens per request. It calculates output tokens in the same way. Each token total is divided by one million and multiplied by its rate. The two costs are added.

The pricing date can be passed into the function. Tests use this option so that a future rate change does not unexpectedly rewrite an old expected result. The source URL and checked date are included in the result so the interface can point users back to evidence. Always verify a price at its provider source before using a real business budget.

## Understanding the optimization result

The optimization engine builds possible scenarios and calculates each one using the same baseline and savings functions. A scenario can keep the current model, choose a lower-priced model that passes the quality filter, or route a stated share of eligible work to a lighter model. Prompt caching and batch processing are applied with explicit assumptions. The engine picks the least-cost scenario it calculated and returns both the summary and a list of explanation steps.

Caching is limited to non-batched traffic in the combined estimate. This rule prevents the same request from earning both the full caching estimate and the batch discount. The breakdown is explanatory, while the final optimized amount is the result of the combined scenario math. The Meterline capacity figure is a separate illustrative scenario and assumes a flat 20 percent discount; it is not added to the ordinary optimized result.

## Reports, leads, and email

Report routes accept workloads, validate them, recalculate the results on the server, and store a public report record. Contact information is stored in a separate leads table. A report page can be opened by anyone who has its UUID link. The report is therefore public-by-link and should contain no personal contact details. A lead submission needs consent and is protected by request limits. Resend delivery is optional and only attempted when all required sender settings and a report ID exist.

The app code can contain an email route without the sender being ready to deliver to arbitrary recipients. Resend requires an authorized sender domain or sender identity under its current service rules. The app currently reports a successful lead save separately from whether an email was sent. Email sending is not a condition for the cost calculations.

## Security in plain language

Server environment variables hold the Groq key, Supabase server key, rate-limit salt, and optional Resend key. The code reads them on the server; names beginning with NEXT_PUBLIC are not used for secrets. Supabase server requests are made by src/lib/server/supabase.ts. SQL row-level security denies ordinary public access to the tables, while server routes use the secret key for permitted operations. Database functions count requests and reserve daily AI spend.

The request body reader has a size limit before JSON is parsed. API routes check schemas and rate limits. IP addresses are hashed with a server salt before their value is used as a rate-limit bucket key. Error responses are deliberately generic so database details are not sent to visitors. These controls reduce risk, but production security still depends on correct secret setup, database policies, provider settings, and regular review.

## Tests and what they prove

Vitest tests the math and validation using fixed sample inputs. For example, a baseline test can calculate known token totals and compare the expected dollar amount. The optimization tests check that the separate savings levers reconcile and that combined savings do not exceed the baseline. The suite also tests model filters, price variants, schema behavior, and portfolio totals.

Automated tests do not call Groq, Supabase, or Resend. They do not prove that an API key is valid, a database policy is configured correctly in the hosted project, or an email reaches an inbox. Those require safe integration checks in a configured environment. Never paste private keys into a test fixture or into a public issue.

## Deployment and GitHub Actions

The project targets Node.js 22 and can be built on Vercel. GitHub Actions installs from package-lock.json and runs ESLint, TypeScript, and Vitest when a change is pushed or a pull request is opened against main. Vercel separately builds and serves the Next.js app. Production environment variables are added in the hosting dashboard, not committed to Git.

A green CI run proves that the automated workflow passed for that commit. A successful production build proves the app compiled. Neither one proves that every feature is configured in production. After deployment, check the actual public page and the features whose secrets and SQL configuration are available.

## src/app/api/extract-workload/route.ts

File: src/app/api/extract-workload/route.ts.

This server-only POST route is the AI intake boundary. It checks Supabase availability because the shared rate limit and budget counter use the database, reads a size-limited JSON body, checks the description, checks GROQ_API_KEY, applies a rate limit, reserves a daily spend amount, calls Groq, settles the estimate, parses JSON, and validates the result. It never sends the API key to the browser.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import OpenAI from "openai";
import { NextResponse } from "next/server";
import { workloadExtractionSchema } from "@/lib/workloadExtractionSchema";
import { findModelPricing } from "@/lib/pricing";
import { WORKLOAD_EXTRACTION_SYSTEM_PROMPT } from "@/lib/workloadPrompt";
import {
  isWithinRateLimit,
```

## src/app/api/leads/route.ts

File: src/app/api/leads/route.ts.

This POST route validates a lead with Zod, requires consent, applies a size limit and rate limit, checks an optional report exists, and stores the contact record separately. It then tries Resend only if the required email variables and report ID exist. HTML escaping protects the link text inserted into the email body. The response distinguishes saved data from email delivery.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { NextResponse } from "next/server";
import { z } from "zod";
import { isWithinRateLimit, readJsonBody, RequestBodyTooLargeError } from "@/lib/server/apiProtection";
import { createLead, getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";
const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  reportId: z.string().uuid().nullable().optional(),
```

## src/app/api/reports/[id]/route.ts

File: src/app/api/reports/[id]/route.ts.

This GET route serves one stored public report as JSON. It checks that the supplied ID has UUID form before querying the database, handles missing configuration and missing reports, and sets cache headers for a short-lived public response. Contact fields are not loaded from the report row.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { NextResponse } from "next/server";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
```

## src/app/api/reports/route.ts

File: src/app/api/reports/route.ts.

This POST route accepts a list of workloads for sharing. It checks the database configuration and rate limit, reads a bounded request, validates the workload array, recalculates it on the server, and saves only report data. Recalculating on the server prevents a browser from choosing an arbitrary savings total and asking the database to preserve it.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { NextResponse } from "next/server";
import { workloadsSchema } from "@/lib/workloadSchema";
import { calculatePortfolioResults } from "@/lib/portfolioEngine";
import { isWithinRateLimit, readJsonBody, RequestBodyTooLargeError } from "@/lib/server/apiProtection";
import {
  createPublicReport,
  isSupabaseConfigured,
```

## src/lib/baseCost.test.ts

File: src/lib/baseCost.test.ts.

These tests use known workloads and catalogue prices to check token multiplication, input/output cost math, invalid numbers, unknown models, and dated pricing variants. A test calls a pure function with values and checks its returned object. No external API is needed for these formula checks.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { calculateBaselineCost } from "./baseCost";
import { MODEL_PRICING } from "./pricing";
import type { Workload } from "./workloadSchema";
const samplePricing = MODEL_PRICING[0]!;
function makeWorkload(
  overrides: Partial<Workload> = {}
```

## src/lib/baseCost.ts

File: src/lib/baseCost.ts.

This module calculates one workload's baseline monthly cost. It finds the selected model, rejects invalid numeric values, resolves the applicable pricing variant, multiplies requests by average tokens, and applies input and output rates separately. It returns both the totals and the pricing source details. Unknown models return null so callers can show a safe failure.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";
export type BaselineCostResult = {
  provider: string;
```

## src/lib/batchOptimization.test.ts

File: src/lib/batchOptimization.test.ts.

These tests check batch-eligible and standard traffic, the correct published batch rates, invalid percentages, and cases where a batch estimate is not available. They make sure the engine does not pretend that a model has batch pricing when its catalogue record does not say so.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { calculateBatchSavings } from "./batchOptimization";
import { calculateBaselineCost } from "./baseCost";
import type { Workload } from "./workloadSchema";
function makeWorkload(overrides: Partial<Workload> = {}): Workload {
  return {
    provider: "OpenAI",
```

## src/lib/batchOptimization.ts

File: src/lib/batchOptimization.ts.

This module estimates the cost when a share of requests may wait for batch processing. It splits input and output tokens into batch-eligible and standard shares, applies the two rate sets, and compares the result to baseline. If the model has no batch pricing or the percentage is invalid, it returns null.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";
import { calculateBaselineCost } from "./baseCost";
export type BatchOptimizationResult = {
```

## src/lib/meterlineCapacity.test.ts

File: src/lib/meterlineCapacity.test.ts.

These tests verify the flat assumption, its math, and the separation between Meterline savings and ordinary optimization. They prevent the committed-capacity discount from accidentally being counted as another ordinary optimization lever.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import {
  calculateMeterlineCapacitySavings,
  METERLINE_DISCOUNT_RATE,
} from "./meterlineCapacity";
import { calculateOptimizedCost } from "./optimizationEngine";
import type { Workload } from "./workloadSchema";
```

## src/lib/meterlineCapacity.ts

File: src/lib/meterlineCapacity.ts.

This module creates a separate illustrative committed-capacity scenario using the assignment's assumed 20 percent discount on an already optimized result. It reports extra and total savings, but does not feed the number back into the standard optimization total. The reason text states the assumption explicitly.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import { calculateOptimizedCost } from "./optimizationEngine";
export const METERLINE_DISCOUNT_RATE = 0.20;
export type MeterlineCapacityResult = {
  standardOptimizedCostUSD: number;
  committedCapacityCostUSD: number;
  additionalMonthlySavingsUSD: number;
```

## src/lib/modelDowngrade.test.ts

File: src/lib/modelDowngrade.test.ts.

These tests cover quality filters, task support, production-only choices, positive savings, sorting, and model evidence coverage. They protect the recommendation rules, not the actual quality of a model on a particular user's prompt. That still needs evaluation with representative examples.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { findDowngradeOptions } from "./modelDowngrade";
import { findModelPricing, MODEL_PRICING } from "./pricing";
import { MODEL_TIERS } from "./modelTiers";
import type { Workload } from "./workloadSchema";
function makeWorkload(
  overrides: Partial<Workload> = {}
```

## src/lib/modelDowngrade.ts

File: src/lib/modelDowngrade.ts.

This module searches for less expensive production models that match the workload's task classification and quality preference. It calculates the alternative using the same baseline engine, keeps only real savings, and sorts the cheapest options first. Each option carries its evidence URL, confidence, reason, and quality trade-off.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
} from "./pricing";
import {
  MODEL_TIERS,
  type QualityTier,
```

## src/lib/modelTiers.ts

File: src/lib/modelTiers.ts.

This file holds provisional per-task model classifications and evidence wording. The code now builds the records with ordinary loops so each task assignment can be read step by step. Most classifications have low confidence and provider documentation; a few have provider-reported evidence. These are judgments, not independent benchmark claims.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Provider } from "./pricing";
export type QualityTier = "frontier" | "balanced" | "lightweight";
export type TaskType =
  | "Chat"
  | "Classification/Extraction"
  | "Summarization"
  | "Code"
```

## src/lib/optimizationEngine.test.ts

File: src/lib/optimizationEngine.test.ts.

These tests compare alternative scenarios and verify savings limits, annual totals, per-lever arithmetic, routing splits, and unknown-model behavior. Some tests use arrays and loops to explore multiple catalogue entries. The test suite checks arithmetic and selection rules, not real-world model quality.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { calculateOptimizedCost } from "./optimizationEngine";
import type { Workload } from "./workloadSchema";
import { MODEL_PRICING } from "./pricing";
import { findDowngradeOptions } from "./modelDowngrade";
import { calculateBaselineCost } from "./baseCost";
function makeWorkload(overrides: Partial<Workload> = {}): Workload {
```

## src/lib/optimizationEngine.ts

File: src/lib/optimizationEngine.ts.

This module compares whole-model and mixed-routing scenarios. For every possible setup it calculates a baseline and eligible cache and batch savings, then selects the lowest estimated total. It returns the selected provider/model, savings breakdown, evidence, trade-off, and plain-language steps. It keeps caching away from batch traffic so savings are not counted twice.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import { calculateBaselineCost } from "./baseCost";
import { findDowngradeOptions } from "./modelDowngrade";
import { calculatePromptCachingSavings } from "./promptCaching";
import { calculateBatchSavings } from "./batchOptimization";
import type { ClassificationConfidence } from "./modelTiers";
export const ASSUMED_ROUTING_SHARE = 0.3;
```

## src/lib/portfolioEngine.test.ts

File: src/lib/portfolioEngine.test.ts.

These tests check one and multiple workloads, verify that line totals add up, keep Meterline separate, and confirm that a chosen pricing date reaches the lower-level functions. The fixed-date tests make results repeatable when catalogue dates change.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { calculatePortfolioResults } from "./portfolioEngine";
import { calculateBaselineCost } from "./baseCost";
import type { Workload } from "./workloadSchema";
function makeWorkload(
  overrides: Partial<Workload> = {}
): Workload {
```

## src/lib/portfolioEngine.ts

File: src/lib/portfolioEngine.ts.

This module combines several workloads. It calculates the baseline, optimization, Meterline scenario, and alternative models for each row. It stops if a row has incomplete results. It then adds totals with a direct loop and derives monthly and annual savings. This is the bridge from individual workload math to the report shown to the user.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import {
  calculateBaselineCost,
  type BaselineCostResult,
} from "./baseCost";
import {
  calculateOptimizedCost,
```

## src/lib/pricing.ts

File: src/lib/pricing.ts.

This large file is data, not the cost engine. It defines provider/model records, price rates, source links, checked dates, model status, aliases, and any special rate variants. Helper functions find a model and select a variant for an input size and pricing date. Rates are stored per one million tokens. Always check the cited provider page before using the values as a real quote.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
/**
export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
```

## src/lib/promptCaching.test.ts

File: src/lib/promptCaching.test.ts.

These tests check the cached and uncached token split, savings math, missing cache rates, and invalid repeated-prefix inputs. They protect the boundaries of the cache estimate, including the fact that caching does not discount output tokens.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { calculatePromptCachingSavings } from "./promptCaching";
import { calculateBaselineCost } from "./baseCost";
import type { Workload } from "./workloadSchema";
function makeWorkload(overrides: Partial<Workload> = {}): Workload {
  return {
    provider: "OpenAI",
```

## src/lib/promptCaching.ts

File: src/lib/promptCaching.ts.

This module estimates savings from implicit prompt caching. It first requires a model with a published cache-read rate and a repeated-prefix percentage greater than zero. It applies the stated cache-hit assumption only to eligible input tokens; output tokens keep their normal price. It returns null when the catalogue cannot support a safe estimate.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Workload } from "./workloadSchema";
import {
  findModelPricing,
  resolveModelPricing,
} from "./pricing";
import { calculateBaselineCost } from "./baseCost";
export const ASSUMED_CACHE_HIT_RATE = 0.8;
```

## src/lib/sanity.test.ts

File: src/lib/sanity.test.ts.

This is the smallest Vitest example in the project. It calls the sanity helper and checks the returned number. Its purpose is to demonstrate the shape of a basic test with an input and an expected result.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, it, expect } from "vitest";
import { add } from "./sanity";
describe("add function", () => {
  it("should return the sum of two numbers", () => {
    expect(add(2, 3)).toBe(5);
  });
});
```

## src/lib/sanity.ts

File: src/lib/sanity.ts.

This tiny module exists as a test-runner smoke-check example. It returns the sum of two numbers. It has no role in the product's cost calculations; it can be removed later along with its test once the student no longer needs a minimal example.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
export function add(a: number, b: number): number {
  return a + b;
}
```

## src/lib/server/apiProtection.ts

File: src/lib/server/apiProtection.ts.

This server helper bounds incoming JSON body size, hashes client IP data for rate-limit keys, asks Supabase to enforce request limits, and reserves or settles daily LLM spend. The stream reader checks actual bytes as they arrive, not only a client-supplied size header. This is more code than a beginner-only demo because these APIs can create cost or store personal data.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { createHash } from "node:crypto";
import { callDatabaseFunction } from "./supabase";
export const DAILY_LLM_SPEND_LIMIT_USD = 5;
export class RequestBodyTooLargeError extends Error {}
export async function readJsonBody(request: Request, maximumBytes: number) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maximumBytes) throw new RequestBodyTooLargeError();
```

## src/lib/server/supabase.ts

File: src/lib/server/supabase.ts.

This is the only small database access layer. It reads server environment variables, builds REST requests with fetch, supports the current Supabase secret key and a legacy server key, and has functions for report and lead records. It does not expose credentials to client components. Errors sent back from Supabase are kept out of user-facing messages.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
type SupabaseConfig = { url: string; apiKey: string; usesSecretApiKey: boolean };
export type PublicReportData = {
  workloads: unknown[];
  result: unknown;
};
function getConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL;
```

## src/lib/workloadExtractionSchema.test.ts

File: src/lib/workloadExtractionSchema.test.ts.

These tests try both valid and invalid AI extraction objects. They check inferred field names and task choices, and now also check that fractional or over-limit request counts are rejected. Testing the shared schema protects both AI intake and other callers that rely on the same validation rules.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { describe, expect, it } from "vitest";
import { workloadExtractionSchema } from "./workloadExtractionSchema";
const validExtraction = {
  workload: {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requestsPerMonth: 10_000,
```

## src/lib/workloadExtractionSchema.ts

File: src/lib/workloadExtractionSchema.ts.

This schema checks the AI response wrapper. It reuses workloadSchema for the workload itself and limits inferredFields to known field names. A response can therefore be valid JSON but still be rejected if it contains an unknown field or an invalid task value.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { z } from "zod";
import { workloadSchema } from "./workloadSchema";
export const inferredFieldSchema = z.enum([
  "provider",
  "model",
  "requestsPerMonth",
  "inputTokens",
```

## src/lib/workloadPrompt.ts

File: src/lib/workloadPrompt.ts.

The extraction prompt is shared server-side text. It gives the model allowed task and quality values and clear defaults for missing details. The result is still untrusted and must pass workloadExtractionSchema. The prompt cannot verify that the guessed default matches the user's intent.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
export const WORKLOAD_EXTRACTION_SYSTEM_PROMPT = `
You extract workload facts from a user's plain-English description.
Return one JSON object with exactly two properties: workload and inferredFields.
workload must contain these fields:
provider, model, requestsPerMonth, inputTokens, outputTokens, taskType,
quality, repeatedPrefixPercentage, batchEligiblePercentage.
Use only these taskType values: Chat, Classification/Extraction,
```

## src/lib/workloadSchema.ts

File: src/lib/workloadSchema.ts.

This file is the shared runtime definition for workload inputs. It lists allowed task and quality values, requires provider and model names, makes counts whole numbers, puts upper bounds on large counts, and keeps percentages in range. It derives the TypeScript Workload type from the schema so runtime rules and compile-time shape are connected.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { z } from "zod";
export const TASK_TYPES = [
  "Chat",
  "Classification/Extraction",
  "Summarization",
  "Code",
  "RAG/Q&A",
```

## src/app/layout.tsx

File: src/app/layout.tsx.

The root layout wraps every page in the site. It imports global CSS and sets browser metadata, including the VALENCE title and description. The simple body wrapper means page-specific content stays in the route files. This is also where shared font setup would belong if the project later chooses one.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "VALENCE | LLM Cost Intelligence",
  description: "Estimate AI workload costs and compare explainable optimization options.",
};
export default function RootLayout({
```

## src/app/page.tsx

File: src/app/page.tsx.

The home page is the main coordinator. It keeps the extracted workload, inferred field names, current portfolio result, report ID, and user-facing messages in React state. It passes callbacks into the input components, calculates the submitted workloads, and asks the report API to save a shareable copy. It then passes the result to ResultsDashboard.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
"use client";
import { useState } from "react";
import DescriptionInput from "@/Components/DescriptionInput";
import ResultsDashboard from "@/Components/ResultsDashboard";
import WorkloadForm from "@/Components/WorkloadForm";
import { calculatePortfolioResults } from "@/lib/portfolioEngine";
import type { PortfolioResult } from "@/lib/portfolioEngine";
```

## src/app/reports/[id]/opengraph-image.tsx

File: src/app/reports/[id]/opengraph-image.tsx.

This route generates a social preview image for a report. It reads the saved monthly savings when possible and renders a styled image with Next.js ImageResponse. If storage is temporarily unavailable, the image still renders with a zero fallback instead of crashing the share preview.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import { ImageResponse } from "next/og";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";
export const alt = "VALENCE LLM cost report with estimated savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function OpenGraphImage({
  params,
```

## src/app/reports/[id]/page.tsx

File: src/app/reports/[id]/page.tsx.

This dynamic server page loads a report by ID and displays its totals and workload summary. It builds page metadata for sharing and returns not-found when the data is missing or malformed. The page uses a server-side database helper rather than putting a database key in browser code. The report is public to anyone who has its link.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";
import type { PortfolioResult } from "@/lib/portfolioEngine";
export const instant = false;
type ReportContext = { params: Promise<{ id: string }> };
```

## src/Components/DescriptionInput.tsx

File: src/Components/DescriptionInput.tsx.

This client component collects a plain-English description and posts it to the extraction route. It tracks loading and error messages so the button and feedback reflect the request. On success it calls the page-provided callback with the validated workload and the names of inferred fields. It does not calculate cost.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
"use client";
import { useState } from "react";
import type { Workload } from "@/lib/workloadSchema";
type DescriptionInputProps = {
  onExtract: (
    workload: Workload,
    inferredFields: string[]
```

## src/Components/LeadCapture.tsx

File: src/Components/LeadCapture.tsx.

This client component gathers an email, optional company and role, spend range, consent, and an interest type. It posts those values to /api/leads and shows the server's result. A saved lead and a delivered email are separate outcomes, so the message can say that storage worked while delivery is not configured.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
"use client";
import { useState } from "react";
type LeadCaptureProps = {
  reportId: string | null;
  mode: "report" | "price_alert" | "meterline_call";
};
export default function LeadCapture({ reportId, mode }: LeadCaptureProps) {
```

## src/Components/ResultsDashboard.tsx

File: src/Components/ResultsDashboard.tsx.

This component presents the result totals, savings levers, per-workload breakdown, model alternatives, share link, and lead form. The money helper now shows extra decimal places below one dollar so a small estimate is visible. The component displays data produced by the calculation modules; it does not decide the recommended model.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
import type { PortfolioResult } from "@/lib/portfolioEngine";
import LeadCapture from "@/Components/LeadCapture";
type ResultsDashboardProps = {
  result: PortfolioResult;
  reportId: string | null;
};
function money(amount: number) {
```

## src/Components/WorkloadForm.tsx

File: src/Components/WorkloadForm.tsx.

This client component edits one or more Workload objects. It loads saved values from localStorage, validates restored values, updates one row when a field changes, and validates the whole array on submit. The small field and numberInput helpers remove repeated label and number-input markup. Submitted data goes back to the page through a callback.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
"use client";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { MODEL_PRICING } from "@/lib/pricing";
import { workloadsSchema, type Workload } from "@/lib/workloadSchema";
type WorkloadFormProps = {
  extractedWorkload: Workload | null;
```

## src/app/globals.css

File: src/app/globals.css.

This file contains the global visual rules: page layout, form controls, result cards, colors, and responsive behavior. It does not contain the business calculation. A CSS class in a component connects the markup to a style rule here. Keeping style separate makes it possible to adjust presentation without changing cost math.

How to read it: first identify imports, because they show which other modules this file depends on. Next find exported functions, components, types, or constants. An export is something another file can import. Then trace its inputs and returned value. For a UI component, follow its props and event callbacks. For a library function, note the data it reads and the object it returns. For a test, identify the sample input and expected result.

Audit questions: Does the function receive data from a browser, an API, or a trusted module? Is that data validated at the boundary? Does this file make a network request or only calculate/format? Which test covers its behavior? If it uses an assumption, is that assumption visible in the returned explanation or documentation? Do not remove a check until you understand what input it protects.

Small source excerpt (for orientation):

```text
@import "tailwindcss";
:root {
  color-scheme: light;
  --ink: #14231e;
  --muted: #62736c;
  --line: #dce7df;
  --paper: #f6f8f3;
```
