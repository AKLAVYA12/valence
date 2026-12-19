# Landing page copy

## Hero

**Headline:** Understand your AI spend. Optimize every token.

**Subheadline:** Compare your LLM workload against published model prices and see estimated savings from model changes, caching, batching, and routing.

**Primary CTA:** Calculate my costs

## Social proof

**Mocked example — not a customer quote:** “A sample support workload can reveal how much token mix and model choice affect the monthly bill.”

## FAQ

### Is my data stored?

Workloads stay in your browser while you use the calculator. If report storage is configured and you create a share link, workload details and calculated results are saved in a public report. Email and company details are stored separately and are not included in that report. Do not enter secrets, customer prompts, or personal data.

### How accurate is this?

The calculation is deterministic, but it is still an estimate. It uses the token volumes you enter and the prices in the catalogue. It does not reproduce every provider bill adjustment, tool fee, retry, throughput tier, or quality outcome. Check the linked price sources and evaluate alternatives on representative prompts.

### Does VALENCE use AI to calculate savings?

No. The optional language model only extracts workload fields from your description. Zod validates the response, and deterministic TypeScript calculates costs and savings.

### Will the recommended model produce the same quality?

That is not guaranteed. The tiers are preliminary screening groups based on provider documentation and limited public evidence. Test the candidate against your own workload before switching production traffic.

### What happens when AI extraction is unavailable?

Use the manual form. It performs the same cost calculations without an AI call. AI extraction can be disabled when the server budget is reached or its database/key configuration is missing.
