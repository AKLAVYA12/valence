## Day 1 — 2026-12-16

**Hours worked:** 2

**Shipped today:** Set up the whole foundation for VALENCE. After checking my environment (Node 22.19.0, npm 11.6.0, Git configured), I created the project with create-next-app on Next.js 16.5.2, React 19.3.1 and TypeScript 5.9.3, using the App Router, Tailwind, ESLint, Turbopack and strict mode. I ran the dev server and confirmed it works at localhost:3000, removed the unused starter CSS and SVG files, and ran npx tsc --noEmit successfully. For testing I installed Vitest 5.1.2 and Vite 8.4.4, updated @types/node to 22.20.8, created vitest.config.ts and wired up the npm test script. I wrote a first sample test (src/lib/sanity.ts and sanity.test.ts, a simple addition check using describe, it, expect and toBe) to prove the setup works. ESLint passes with npx eslint . after I switched it to 9.x. On the Git side, I initialised the repo, set my username and email, created a public GitHub repository at https://github.com/AKLAVYA12/valence, added it as origin, renamed the branch to main and pushed the first commit.

**Learned:** How the App Router is structured, what strict mode checks, and how npm peer dependencies can block an install. I also got comfortable with basic Vitest configuration and tests, the Git workflow from init through commits, branches and remotes, and managing a repository from the terminal with the GitHub CLI.

**Stuck on:** Three setup problems took up a lot of time. The first Vitest install failed because of an @types/node version mismatch. After that, Vitest hit a missing Rolldown native binding, which a clean reinstall of dependencies fixed. ESLint 10 also conflicted with the peer requirements of the Next.js plugins, so I went back to ESLint 9.x. All three are resolved and the test setup works again.

**Tomorrow:** Finish the Day 1 items I didn't get to: set up GitHub Actions CI, deploy the first version to Vercel, and build the landing page. Then start on the TypeScript cost engine and keep up the customer outreach.

## Day 2 — 2026-12-17

**Hours worked:** [fill in the real number]

**Shipped today:** Started by finishing the items I carried over from yesterday. I set up GitHub Actions CI so that lint, type-check and the tests run on every push to main. I deployed the first version of the app to Vercel, and it is live at [paste your Vercel URL]. I built the first version of the VALENCE landing page. After that I began the TypeScript cost engine, [write one line on what exists so far, for example the types or the baseline cost function]. I also kept up my customer outreach and [say how many people you have contacted or spoken to].

**Learned:** [one or two honest sentences, for example something about GitHub Actions or Vercel that you didn't know yesterday]

**Stuck on:** [anything that slowed you down, or "Nothing major today" if that's true]

**Tomorrow:** Build the multi-line workload form with state that survives a page reload, then the plain-English intake route with Zod validation, a review screen and a manual fallback. Keep going with customer outreach.