# Build log draft notice

This file contains earlier first-person notes and hour totals. They are not independently verified by repository history. The student should confirm or correct those personal claims before submitting the log. At the start of this follow-up, Git had commits on four dates and the log had four dated entries. A real Day 5 entry is recorded below. Day 6 remains a future entry and must be completed after that day's actual work. Fill actual hours; do not backdate or invent off-days.

## Day 1 — 2026-12-16

**Hours worked:** 2

**Shipped today:** Set up the whole foundation for VALENCE. After checking my environment (Node 22.19.0, npm 11.6.0, Git configured), I created the project with create-next-app on Next.js 16.5.2, React 19.3.1 and TypeScript 5.9.3, using the App Router, Tailwind, ESLint, Turbopack and strict mode. I ran the dev server and confirmed it works at localhost:3000, removed the unused starter CSS and SVG files, and ran npx tsc --noEmit successfully. For testing I installed Vitest 5.1.2 and Vite 8.4.4, updated @types/node to 22.20.8, created vitest.config.ts and wired up the npm test script. I wrote a first sample test (src/lib/sanity.ts and sanity.test.ts, a simple addition check using describe, it, expect and toBe) to prove the setup works. ESLint passes with npx eslint . after I switched it to 9.x. On the Git side, I initialised the repo, set my username and email, created a public GitHub repository at https://github.com/AKLAVYA12/valence, added it as origin, renamed the branch to main and pushed the first commit.

**Learned:** How the App Router is structured, what strict mode checks, and how npm peer dependencies can block an install. I also got comfortable with basic Vitest configuration and tests, the Git workflow from init through commits, branches and remotes, and managing a repository from the terminal with the GitHub CLI.

**Stuck on:** Three setup problems took up a lot of time. The first Vitest install failed because of an @types/node version mismatch. After that, Vitest hit a missing Rolldown native binding, which a clean reinstall of dependencies fixed. ESLint 10 also conflicted with the peer requirements of the Next.js plugins, so I went back to ESLint 9.x. All three are resolved and the test setup works again.

**Tomorrow:** Finish the Day 1 items I didn't get to: set up GitHub Actions CI, deploy the first version to Vercel, and build the landing page. Then start on the TypeScript cost engine and keep up the customer outreach.

## Day 2 — 2026-12-17

**Hours worked:** 3

**Shipped today:** I started with the infrastructure I had carried over from yesterday. I set up a GitHub Actions workflow that runs ESLint, the TypeScript type-check and the Vitest tests on every push. The first run failed with a TypeScript error in src/app/layout.tsx, because the LayoutProps<"/"> type wasn't available in CI, so I replaced it with React.ReactNode, pushed again and confirmed that all checks pass on GitHub. Then I connected the repository to Vercel and deployed VALENCE to production successfully, at https://valence-green.vercel.app/

After that I moved on to the main feature work and built the multi-workload input form in src/components/WorkloadForm.tsx. I wrote a TypeScript Workload type to describe the data, and the form has all nine required fields: provider, model name, monthly requests, average input and output tokens per request, task type, quality requirement, the percentage of input that is a repeated prefix, and the percentage of requests that can wait up to 24 hours for batch processing. The inputs are controlled with React useState, and a handleChange() function updates one field of one workload at a time. Users can add and remove workloads, but the last remaining workload can't be removed, and submitting the form collects the data from every line. I tested it with several workloads at once and confirmed their values stay independent of each other. TypeScript type-checking, ESLint and Vitest all pass.

**Learned:** How to manage an array of objects in React state, updating a single object with map() and removing one with filter(). I also learned how to handle a dynamic form with controlled inputs, convert numeric input with Number(), and manage several form sections that appear and disappear. On the infrastructure side, I learned how GitHub Actions checks code on every push, how to deploy a Next.js app through Vercel, and how to debug a TypeScript error that appears in CI but not locally.

**Stuck on:** The form itself went smoothly. The only real hiccup was the LayoutProps error in the first CI run, which I fixed and reran until it went green.

**Tomorrow:** Add Zod validation for the workload inputs and localStorage persistence so the data survives a page refresh, then connect both to the form. After that, start on the plain-English AI intake.

## Day 3 — 2026-12-18

**Hours worked:** 3

**Shipped today:** Today was about making the form trustworthy and making it remember its data. I installed Zod and wrote src/lib/workloadSchema.ts, where a z.object() schema describes one workload and checks all nine fields. A second schema, workloadsSchema, validates the whole array of workloads. I derive the TypeScript Workload type from the schema with z.infer, so the type and the validation rules can't drift apart. In WorkloadForm.tsx I run submitted data through safeParse(), so bad input produces clear error messages and never an exception, and a success message appears when everything is valid.

I also added localStorage persistence with useEffect. The form loads previously saved workloads when the app starts and saves every change automatically, converting between objects and JSON along the way. Broken saved JSON is caught and handled, and a loading flag stops the initial empty state from overwriting saved data before it has been restored. I fixed the Vitest problem that kept coming back (the missing Rolldown native binding) and cleared the React Hooks ESLint warnings about updating state inside an effect, including correcting an invalid ESLint suppression comment I had written.

The Rolldown fix caused a new problem that I only found after deploying. I had installed the Windows-specific binding as a normal dependency, and Vercel's Linux build failed because it couldn't install it. I moved the binding into optionalDependencies so Windows development and Linux deployment both work, regenerated the lockfile, confirmed that TypeScript, ESLint and Vitest pass locally, and pushed the fix to GitHub. The deployment now succeeds.

**Learned:** How to write Zod schemas, and the difference between runtime validation and TypeScript's compile-time checking. I also learned how useEffect syncs React with browser APIs such as localStorage, how JSON serialization works, and why React's lint rules warn about state updates inside effects. The biggest lesson was cross-platform npm dependencies: something that works on my Windows machine can break on a Linux server, so I need to check against a Linux environment and not only locally.

**Stuck on:** Vitest first failed because Rolldown's platform-specific native binding was missing. My fix for that then broke the Vercel build, because the Windows-only package was installed as a regular dependency. I also lost some time to React Hooks ESLint warnings and an invalid suppression directive. All of these are resolved.

**Tomorrow:** Start the plain-English AI intake: let users describe their workload in their own words, send it to the OpenAI SDK from a server-side route, validate the structured output with Zod, and fall back to the manual form if anything fails. Also validate the data restored from localStorage with Zod, and keep building the deterministic cost calculation engine.

## Day 4 — 2026-12-19

**Hours worked:** 7

**Shipped today:** This was the biggest day so far. I started with the plain-English AI intake. I used the OpenAI SDK with Groq as the API provider, so users can describe their workload in their own words and not fill in every field by hand. The work is in a server-side route at src/app/api/extract-workload/route.ts. It checks the incoming description, asks the model for structured JSON, and validates the extracted workload against the Zod schema I wrote earlier. The response contains the extracted workload plus information about which fields were inferred. The AI only extracts information, and the cost calculations stay deterministic and separate. A successful extraction fills WorkloadForm.tsx so the user can review and edit the values without copying anything over. I also fixed an authentication error caused by a wrongly named environment variable and switched the app to GROQ_API_KEY.

Then I connected the portfolio calculation engine to the form and the results page. It combines multiple workloads into one result, with current spend, optimised spend, monthly savings, annual savings and, shown separately, the Meterline committed-capacity scenario, and it has its own tests. I tracked down an invalid provider and model input that was stopping the baseline cost from being calculated, and fixed it. On a realistic workload, VALENCE took a current spend of $2,800 a month down to $42.75 a month, an estimated saving of $2,757.25 a month.

After that I built out the optimisation engine and the backend. The engine now produces model alternatives with task-specific evidence, a savings breakdown, routing estimates, and prompt-caching and batch scenarios with a rule that stops them overlapping. On the backend I added public report storage and retrieval, lead storage, database-backed request limits and a daily budget cap for the AI endpoint, together with Supabase SQL policies and functions, support for the current Supabase secret-key format, and a server environment template. The UI and the API show fallback messages when credentials are missing. I also replaced the starter page metadata, improved how low-dollar estimates are displayed, and tightened validation of monthly request counts and token counts.

Local checks all pass: 69 tests across 9 test files, `npx tsc --noEmit`, `npx eslint src` and `npm run build`. Vitest prints a Vite config-loader warning, which doesn't block anything. These automated checks don't call Groq, Supabase or Resend, so I still need to verify those on the production deployment.

**Learned:** How to use the OpenAI SDK with a compatible provider, how to make server-side requests in the Next.js App Router, and how to process structured JSON from an LLM. I learned how to pass a child component's result up to parent state to populate an existing form, and how individual workload results add up into a portfolio-level number. Two lessons stand out: keep AI extraction apart from deterministic business logic, because the AI can interpret what a user writes but should never invent prices or calculate savings, and always check provider and model values against the pricing catalogue before calculating anything.

**Stuck on:** The first API calls failed with an authentication error because the environment variable name and the API key setup didn't match, which I fixed. I also had TypeScript and ESLint problems with `any` types and React state updates inside effects, which are now clean. The invalid provider and model values caused calculation failures until I fixed them, and I want to make sure the intake always maps what the model returns to an entry in the pricing catalogue.

**Tomorrow:** Verify the whole flow on the live deployment, including Groq, Supabase and Resend, since my local checks don't cover those. Validate data restored from localStorage with Zod, build out the landing page, and capture screenshots for the README. Reach out to real developers and founders for the customer conversations, and start on the required documentation.

## Day 5 — 2026-12-20

**Hours worked:** [fill in your actual hours]

**Shipped today:** Ran the mobile PageSpeed Insights report for the deployed VALENCE page. Lighthouse 13.8.0 reported 100 Performance, 100 Accessibility, and 100 Best Practices in one emulated Moto G Power / slow 4G lab run. Saved the report link and a screenshot in the repository. PageSpeed reported no real-user field data. The first Lighthouse CLI attempt could not verify the npm registry certificate, so I used Google's PageSpeed Insights report instead. No workload form was submitted and no customer data was sent.

**Learned:** A mobile Lighthouse score is a lab result from a particular device and network setup. The same page can score differently on another run, and an automated Accessibility score does not prove every interaction is accessible by keyboard or screen reader.

**Stuck on:** The local Lighthouse CLI could not fetch its package because of a certificate verification error. PageSpeed Insights completed the mobile audit successfully.

**Tomorrow:** Complete the final assignment review after real Day 6 work. Capture any remaining product screenshots and demo evidence, complete genuine customer conversations, and write the student's own retrospective ratings. Fill the actual hours for each day.

## Day 6 — 2026-12-21 (pending; complete after the work happens)

**Hours worked:** [fill in actual hours after Day 6]

**Shipped today:** [record only work actually completed on 2026-12-21]

**Learned:** [write what you actually learned]

**Stuck on:** [record a real blocker, or state that there was none]

**Tomorrow:** [write the next real step, or state that the project is complete]
