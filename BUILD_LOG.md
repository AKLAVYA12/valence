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

**Hours worked:** 

**Shipped today:** Today was about making the form trustworthy and making it remember its data. I installed Zod and wrote src/lib/workloadSchema.ts, where a z.object() schema describes one workload and checks all nine fields: provider and model name are required, monthly requests and input and output tokens can't be negative, task type and quality requirement are required, and both the repeated-prefix percentage and the batch-eligible percentage must be between 0 and 100. A second schema, workloadsSchema, validates the whole array and insists on at least one workload. I now derive the TypeScript Workload type from the schema with z.infer, so the type and the validation rules can't drift apart. In WorkloadForm.tsx I run submitted data through safeParse(), so bad input produces error messages and never an exception, and a success message appears only when everything is valid. Invalid workloads can no longer be submitted as valid data.

I also added localStorage persistence with useEffect. The form loads previously saved workloads when it opens and saves automatically whenever the data changes, converting between objects and JSON with JSON.stringify() and JSON.parse(). If the saved JSON is broken, the form handles the error and doesn't crash, and a loading state stops the initial empty form from overwriting saved data before it has been restored. Along the way I fixed a React ESLint warning about restoring state inside an effect with a targeted rule suppression, and I fixed the Vitest problem that had been returning by installing the matching Windows x64 Rolldown native binding. TypeScript, ESLint and Vitest all pass again.

**Learned:** How to write Zod schemas, why safeParse() is better than parse() for form input, how to read errors from result.error.issues, and how z.infer turns a schema into a type. I also learned how useEffect and its dependency arrays behave, how localStorage stores data and fails, and why React's lint rules warn about state updates inside effects. Finally, I got a better understanding of how npm optional dependencies and native modules are installed per platform.

**Stuck on:** Vitest failed at first because Rolldown's platform-specific native binding was missing, and I had to work out that the Windows x64 package was the one needed. ESLint also flagged a synchronous state update in the effect that loads localStorage, which I resolved with a suppression for that one line. Two unrelated unused-font warnings in src/app/layout.tsx are still there.

**Tomorrow:** Validate the data restored from localStorage with Zod, and check that the platform-specific Rolldown dependency doesn't break the Linux-based GitHub Actions CI. Then start the plain-English AI intake with the OpenAI SDK, validate its structured output with Zod, and add a manual fallback. Keep building the deterministic cost calculation engine.