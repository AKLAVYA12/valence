# Go-to-market plan

## Target user and trigger

The first target is an engineering manager or hands-on staff engineer at a Series A B2B SaaS company with roughly 20–100 engineers and a recurring LLM bill above $10,000 per month. Their team has at least one customer-facing workflow and one background task such as classification, summarisation, or document extraction. The moment to reach them is after a bill grows unexpectedly, a finance partner asks for an explanation, or an engineer notices that a frontier model is doing repetitive low-complexity work. Likely searches include “LLM API cost optimization,” “reduce OpenAI API bill,” and “prompt caching cost calculator.”

## Where to find them

For the first month, use one primary channel: helpful, transparent posts and replies in engineering communities where people discuss production LLM systems, such as Hacker News, r/LocalLLaMA, and the MLOps Community. The post should demonstrate the calculator with a clearly labeled example and link to the tool. It should disclose that savings are estimates, show the price sources, and invite corrections. Do not post unsolicited company pitches or claim benchmark equivalence.

## First 100 users in 30 days without paid ads

In week one, finish the manual path, publish the price and tier assumptions, and ask five engineers to try one real workload while screen-sharing. In week two, write three short technical posts: how to estimate token cost, why cache hits are an assumption, and how to avoid counting batch and cache savings twice. Share them in the selected communities only where rules allow it. In week three, use the questions and confusion from those posts to simplify workload entry and add missing price sources. In week four, publish an anonymized worked example only with the user's permission and invite readers to compare their own workload. The working target is 100 completed reports, not 100 visits; if community rules or feedback indicate the content is unwelcome, stop and revise the channel plan.

## Meterline-only distribution

Meterline can show the optimizer inside its own API gateway usage dashboard, with a “review model mix” action prefilled from the customer's own usage aggregates. That placement can reach teams already spending enough to benefit from committed capacity. It should require explicit user consent before exporting workload data and should distinguish the estimated 20% scenario from an actual commercial offer.

## Week-one signals

Look for 25 completed workloads from at least 10 distinct teams, a manual-form completion rate above 40% after a visitor starts, at least five users who can explain why they trust or distrust a result, and zero reports that show an unsupported price as verified. These are learning goals, not historical results. The strongest early signal is that a user returns with a second workload or asks to share a report with a teammate.
