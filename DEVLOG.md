# Development Log

This log summarizes repository changes using the existing Git history and current files. It is a technical record, not a claim about who typed each line or how many hours the student spent. The student should add personal notes and time only from their own records.

## 2026-12-16 — Project foundation

- Set up the Next.js App Router project with TypeScript, Tailwind CSS and ESLint.
- Added Vitest and a first small test to check that the test runner worked.
- Created the public GitHub repository and pushed the initial project.
- The original `BUILD_LOG.md` has the detailed first-person learning notes for this date. Confirm that its claimed hours and reflections are accurate before submission.

## 2026-12-17 — Form and deployment

- Added the first multi-workload input form and connected it to React state.
- Added GitHub Actions checks and connected the repository to Vercel.
- The original build log describes the student's steps and learning. Verify the personal parts before presenting them as the student's own work.

## 2026-12-18 — Validation and persistence

- Added Zod workload validation and browser localStorage persistence.
- Fixed platform-specific dependency behavior so the Windows development setup and Linux deployment can both install the project.
- See the original build log for the claimed learning notes and time; confirm them from personal records.

## 2026-12-19 — AI intake and cost engine

- Added the Groq-backed workload extraction route. The route checks its input and validates the model's JSON before returning it to the editable form.
- Added pricing data, deterministic baseline and portfolio calculations, optimization scenarios, model alternatives, report pages, database and lead routes.
- Added request limiting, AI spend accounting, SQL setup, and documentation for server environment variables.
- Updated page metadata, cost display precision, and numeric input bounds as part of the beginner-readability pass.

## Current verification

Final local checks for this change set passed: 69 tests across 9 files, `npx tsc --noEmit`, `npx eslint src`, and `npm run build`. Vitest printed a non-blocking Vite config-loader warning. These checks did not contact Groq, Supabase or Resend. A successful local build also does not replace checking the live Vercel deployment.

## 2026-12-20 — Mobile audit evidence

- Ran PageSpeed Insights against the deployed page in mobile mode using Lighthouse 13.8.0.
- Recorded Performance 100, Accessibility 100, and Best Practices 100. The report says field data is unavailable, so these are lab results from one run.
- Saved the report reference and score capture in `README.md` and `screenshots/lighthouse-mobile.png`.
- The npm Lighthouse CLI attempt stopped at registry certificate verification; the PageSpeed report completed successfully.

## Student-owned records to complete

- Add actual time spent only if the assignment requests it and the time can be supported.
- Add genuine customer conversations in `CUSTOMER_CONVERSATIONS.md`; do not invent interview answers.
- Six product screenshots supplied by the student are stored under `screenshots/`; the README links those files and the supplied demo video.
- The requested Day 6 was omitted, so the six-day assignment schedule is incomplete.
- Review the final code and rewrite the learning reflection in the student's own words.
