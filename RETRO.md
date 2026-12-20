# Retrospective — review draft

The first four answers below are drafted from the build log and repository history. Review them for accuracy and rewrite them in your own words before submission. Scores below are Codex's suggested ratings, based only on the available project evidence. They are not the student's own self-ratings; the student must confirm or change them before submitting as personal reflections.

## 1. Hardest bug and how I found it

The most useful bug to describe is the mismatch between my Windows development environment and Vercel's Linux build. My local Vitest setup initially failed because a Rolldown native binding was missing. I fixed that by adding the Windows binding as a normal dependency, then continued developing because the local checks passed. The next deployment failed during dependency installation. At first it looked like a Vercel or Next.js problem, but the dependency was specific to Windows and the deployment runner was Linux. I moved the binding to `optionalDependencies`, regenerated the lockfile, and deployed again. That let npm install the platform-specific binding only where it applied, and the Linux build could continue. The lesson was that a successful local run does not prove the dependency graph works on the deployment platform. I now treat platform-specific packages and CI as part of the implementation, rather than a last-minute release check. This account is based on the existing Day 3 build-log entry.

## 2. A decision I reversed

I started with free-text model names because it seemed like the simplest form control and let a user type any provider/model combination. That choice made it easy to enter values that looked plausible but did not match the catalogue exactly. One workload was submitted with an unknown provider and a model typed as “gpt 3”; the calculator correctly refused to invent a price, but the form did not help the user understand or prevent the mismatch. I changed the form to populate model choices from the pricing catalogue and filter them by provider. The form can still display an unrecognized imported value so the user can review it, but the user must choose a listed model before the report can be calculated. This is a small change with a clear benefit: the input control now uses the same source of truth as the price engine. The trade-off is that the list must be maintained when provider models change. That is preferable to silently calculating against a guessed model. This decision is reflected in the current form and model catalogue.

## 3. How the intake prompt evolved

The current intake prompt asks the model to return a JSON object with a workload and a list of inferred fields. It defines allowed task and quality values, defaults missing numeric fields to zero, uses `Unknown` where provider or model was not stated, and explicitly says not to calculate cost or savings. The route validates both parts with Zod before passing the workload to the editable form. That keeps the model's role narrow and makes every default visible for review. However, the repository does not retain a reliable early prompt version or a specific natural-language example that broke it. I will not invent one for this retrospective. Before submission, I should test and record a real ambiguous input, such as a description that gives a monthly ticket count but no token lengths, and document the exact extraction and correction. Until that evaluation is done, this answer is an honest record of the current prompt design, not proof that a measured prompt iteration improved accuracy.

## 4. How I used AI coding tools

I used Codex to inspect the existing project, explain unfamiliar code, and make focused edits that I can review file by file. I kept calculations deterministic and used the assistant for implementation support rather than asking a language model to produce financial results. I checked the assistant's work by reading the changed code, running Vitest, running `tsc --noEmit`, and reviewing provider documentation for model IDs and prices. One mistake I caught was treating a generated per-task classification map as if it automatically made quality tiers truly task-specific. The map initially copied one global tier to every listed task. I reviewed the data, added explicit unsupported-task gaps, and made the DeepSeek Flash code and agentic cases distinct only where provider-reported benchmarks gave a reason. This still has low-confidence judgments and is documented that way. The tool can produce code that is well-typed but makes weak product assumptions, so I need to inspect both the logic and the evidence before trusting an output.

## 5. Self-rating

The table contains suggested 1–10 scores and reasons based on the code and available records. Review them and change any score or reason that does not match your own view before submission.

| Area | Codex suggested score | Evidence-based reason |
|---|---:|---|
| Discipline | 7/10 | The repository records work across five dates and has a Day 5 entry, while the requested plan omits Day 6 and actual hours still need the student's review. |
| Code quality | 8/10 | The app uses strict TypeScript, input validation, deterministic pricing modules, and automated checks, though the student should verify the external integrations and assumptions personally. |
| Design sense | 7/10 | The supplied screenshots show a consistent, readable interface and a clear flow, but the screenshots alone do not establish full responsive or accessibility quality. |
| Problem-solving | 8/10 | The build record describes resolving dependency, deployment, validation, and pricing issues and checking changes with local tools and CI. |
| Product thinking | 7/10 | The product explains estimates and trade-offs, but there are no recorded customer conversations to validate demand or usability. |
