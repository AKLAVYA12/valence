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

**Hours worked:** 4

**Shipped today:** Today I built the plain-English AI intake and connected it to the manual form. I used the OpenAI SDK with Groq as the API provider, so users can describe their workload in their own words and not fill in every field by hand. The work is in a server-side route at src/app/api/extract-workload/route.ts. It checks the incoming description, asks the model for structured JSON, and validates the extracted workload against the Zod schema I wrote earlier. The response contains the extracted workload plus information about which fields were inferred. The AI only extracts information, and the cost calculations will stay deterministic and separate.

I then connected the extraction component to WorkloadForm.tsx. When extraction succeeds, the form fills itself with the extracted values, so the user can review and edit them without copying anything over. I also fixed an authentication error caused by a wrongly named environment variable, switched the app to GROQ_API_KEY, and confirmed that the endpoint returns responses and the values land in the form.

**Learned:** How to use the OpenAI SDK with a compatible provider, how to make server-side API requests in the Next.js App Router, and how to process structured JSON from an LLM. I also learned how to pass a child component's result up to parent state and use it to populate an existing form. The most important lesson was keeping AI extraction apart from the business logic: the AI can interpret what a user writes, but it should never invent prices or calculate savings.

**Stuck on:** The first API calls failed with an authentication error because the environment variable name and the API key setup didn't match. I corrected the configuration and the extraction flow now works. I also hit TypeScript and ESLint problems around `any` types and React state updates inside effects. I'm still cleaning those up, and I haven't run the final checks since my latest code changes.

**Tomorrow:** Start the deterministic pricing engine: a structured pricing catalogue for the supported models, baseline monthly cost from input and output token volumes, and then the optimisation calculations for model alternatives, caching and batch processing, all explainable and separate from the AI extraction. I also want to validate data restored from localStorage with Zod and add more automated tests.