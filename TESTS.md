# Automated tests

Run all automated tests with:

```powershell
npx vitest run
```

| Test file | Coverage |
|---|---|
| `src/lib/baseCost.test.ts` | Token-volume math, input/output pricing, invalid workload values, unknown models, and pricing variants. |
| `src/lib/batchOptimization.test.ts` | Eligible and non-eligible traffic, published batch rates, and no-savings cases. |
| `src/lib/meterlineCapacity.test.ts` | The assignment's flat 20% illustrative discount and separation from the ordinary optimization result. |
| `src/lib/modelDowngrade.test.ts` | Quality filters, task support, production-only recommendations, positive savings, sorting, task-specific evidence, and coverage of production catalogue models. |
| `src/lib/optimizationEngine.test.ts` | Scenario selection, bounded savings, annual math, per-lever reconciliation, routing split, and unknown-model handling. |
| `src/lib/portfolioEngine.test.ts` | Single and multi-workload aggregation, separate Meterline scenario, and consistent pricing-date propagation. |
| `src/lib/promptCaching.test.ts` | Cache hit assumptions, cached/uncached input math, missing cache pricing, and invalid percentages. |
| `src/lib/sanity.test.ts` | Basic Vitest configuration smoke check. |
| `src/lib/workloadExtractionSchema.test.ts` | Valid structured extraction output and rejection of invalid inferred-field names. |

The workload extraction schema tests also check that monthly request counts are whole numbers and stay within the schema's documented maximum. Input and output token counts use the same whole-number rule and have their own maximums.

Additional checks:

```powershell
npx tsc --noEmit
npx eslint src
npm run build
```

The Vitest suite does not make live calls to Groq, Supabase, or Resend. Database SQL functions and external service integrations must be exercised against configured test credentials before production use.
