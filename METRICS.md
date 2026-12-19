# Product metrics

## North Star

The North Star is **monthly completed reports from qualified teams that explicitly choose to save or share the result**. “Qualified” means the user has entered a workload with at least $1,000 in estimated current monthly cost; it does not imply a sales lead until the user submits contact information. This measures useful, high-intent work rather than raw page views or daily active users. It also fits a tool that a team may use only when its spend changes.

The number should be read alongside trust signals. A report with large but unsupported savings is not success. Each report should retain the pricing date and calculation version so changes can be explained. The public report and dashboard should label estimates and distinguish the committed-capacity illustration from ordinary optimization.

## Three input metrics

1. **Workload completion rate:** visitors who start the form and submit a valid workload. This shows whether token and model entry is understandable.
2. **Report save/share rate:** completed reports that receive a public link or an email request. This indicates that the output is useful beyond a one-time calculation.
3. **Qualified call-intent rate:** high-spend report users who voluntarily submit their email or request a Meterline conversation. This connects product use to the intended business outcome without treating every visitor as a lead.

## First instrumentation

Instrument events for form start, manual or AI intake completion, validation error category, calculation success/failure, report creation, report share click, email submission, and email delivery status. Store only event names, timestamps, aggregate workload size, and internal report IDs. Do not send prompts, email addresses, company names, IP addresses, or raw workload descriptions to analytics. Keep rate-limit IP hashes inside the operational database and set a retention policy before deployment.

Start with a simple weekly dashboard: unique completed reports, completion rate, report save/share rate, lead submissions, qualified-call requests, unsupported-model failures, and percentage of reports with zero or under-$50 savings. Review a sample of outputs with users before optimizing conversion. The most important quality guardrail is the share of users who correctly understand why a recommendation was made and its quality trade-off.

## Direction-change threshold

If fewer than 20% of users who begin a workload complete it after 100 starts, revisit form friction before adding more features. If more than 10% of reviewed reports contain a price or model identity mismatch, pause recommendations for the affected entries and fix source verification first. These are proposed thresholds, not measured results.
