import type { PortfolioResult } from "@/lib/portfolioEngine";
import LeadCapture from "@/Components/LeadCapture";

type ResultsDashboardProps = {
  result: PortfolioResult;
  reportId: string | null;
};

function money(amount: number) {
  const decimals = Math.abs(amount) < 1 ? 4 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: decimals,
  }).format(amount);
}

const savingsLabels = [
  ["Model downgrade", "modelDowngradeUSD"],
  ["Prompt caching", "promptCachingUSD"],
  ["Batch processing", "batchProcessingUSD"],
  ["Model routing", "modelRoutingUSD"],
] as const;

export default function ResultsDashboard({
  result,
  reportId,
}: ResultsDashboardProps) {
  let maxLeverSavings = 1;
  for (const line of result.lines) {
    const breakdown = line.optimization.savingsBreakdown;
    maxLeverSavings = Math.max(maxLeverSavings, breakdown.modelDowngradeUSD);
    maxLeverSavings = Math.max(maxLeverSavings, breakdown.promptCachingUSD);
    maxLeverSavings = Math.max(maxLeverSavings, breakdown.batchProcessingUSD);
    maxLeverSavings = Math.max(maxLeverSavings, breakdown.modelRoutingUSD);
  }

  return (
    <section className="results" aria-labelledby="results-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR COST REPORT</p>
          <h2 id="results-title">Your AI cost analysis</h2>
        </div>
        <p className="muted">Estimates use the selected workload and published prices.</p>
      </div>

      <div className="metric-grid">
        <article className="metric-card">
          <span>Current monthly spend</span>
          <strong>{money(result.currentMonthlyCostUSD)}</strong>
        </article>
        <article className="metric-card">
          <span>Optimized monthly spend</span>
          <strong>{money(result.optimizedMonthlyCostUSD)}</strong>
        </article>
        <article className="metric-card metric-highlight">
          <span>Potential monthly savings</span>
          <strong>{money(result.monthlySavingsUSD)}</strong>
          <small>{result.savingsPercentage.toFixed(1)}% estimated reduction</small>
        </article>
        <article className="metric-card">
          <span>Potential annual savings</span>
          <strong>{money(result.annualSavingsUSD)}</strong>
        </article>
      </div>

      <div className="report-panel">
        <h3>Where savings come from</h3>
        <p className="muted">Caching is applied only to non-batched traffic, so the same request is never counted twice.</p>
        <div className="lever-list">
          {savingsLabels.map(([label, key]) => {
            let value = 0;
            for (const line of result.lines) {
              value += line.optimization.savingsBreakdown[key];
            }
            return (
              <div className="lever-row" key={key}>
                <span>{label}</span>
                <div className="lever-track" aria-label={`${label}: ${money(value)}`}>
                  <div className="lever-fill" style={{ width: `${(value / maxLeverSavings) * 100}%` }} />
                </div>
                <strong>{money(value)}</strong>
              </div>
            );
          })}
        </div>
      </div>

      <div className="workload-results">
        <h3>Workload breakdown</h3>
        {result.lines.map((line, index) => (
          <article className="workload-result" key={`${line.workload.provider}-${line.workload.model}-${index}`}>
            <div className="workload-result-heading">
              <div>
                <p className="eyebrow">WORKLOAD {index + 1} · {line.workload.taskType}</p>
                <h4>{line.workload.provider} · {line.workload.model}</h4>
              </div>
              <strong>{money(line.optimization.monthlySavingsUSD)} saved / month</strong>
            </div>
            <p>
              Estimated cost: {money(line.baseline.totalMonthlyCostUSD)} → {money(line.optimization.optimizedMonthlyCostUSD)} per month.
            </p>
            <p>
              Suggested setup: {line.optimization.recommendedProvider} · {line.optimization.recommendedModel}
              {line.optimization.routedModel
                ? ` with ${line.optimization.routingSharePercentage}% routed to ${line.optimization.routedModel}`
                : ""}
            </p>
            <div className="recommendation-note">
              <p>{line.optimization.recommendationReason}</p>
              <p><strong>Quality trade-off:</strong> {line.optimization.qualityTradeOff}</p>
              {line.optimization.recommendationConfidence && (
                <p>Evidence confidence: {line.optimization.recommendationConfidence}.
                  {line.optimization.recommendationEvidenceUrl && (
                    <> <a href={line.optimization.recommendationEvidenceUrl} target="_blank" rel="noreferrer">Review source</a></>
                  )}
                </p>
              )}
            </div>
            <ul className="step-list">
              {line.optimization.optimizationSteps.map((step) => <li key={step}>{step}</li>)}
            </ul>

            {line.alternatives.length > 0 && (
              <div className="alternative-list">
                <h5>Other lower-cost model options</h5>
                {line.alternatives.map((option) => (
                  <div className="alternative-row" key={`${option.provider}-${option.modelId}`}>
                    <div>
                      <strong>{option.provider} · {option.model}</strong>
                      <span>{option.tier} · {option.confidence} confidence</span>
                    </div>
                    <div>
                      <strong>{money(option.alternativeMonthlyCostUSD)} / month</strong>
                      <span>{money(option.monthlySavingsUSD)} estimated savings</span>
                    </div>
                    <p>{option.qualityTradeOff} <a href={option.evidenceUrl} target="_blank" rel="noreferrer">Evidence</a></p>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {reportId ? (
        <div className="share-panel">
          <div>
            <p className="eyebrow">YOUR SHAREABLE REPORT</p>
            <p>Anyone with this link can see workload details and estimated savings. Contact information is stored separately.</p>
          </div>
          <a href={`/reports/${reportId}`}>Open public report</a>
        </div>
      ) : (
        <p className="muted">Report sharing will be available when server storage is configured.</p>
      )}

      {result.monthlySavingsUSD > 1_000 ? (
        <aside className="meterline-callout">
          <p className="eyebrow">METERLINE OPPORTUNITY</p>
          <h3>There may be room for a committed-capacity conversation.</h3>
          <p>
            The assignment assumes a 20% discount on the optimized estimate. Under that assumption, committed capacity would save another {money(result.meterlineMonthlySavingsUSD)} per month. Actual eligibility and pricing require confirmation.
          </p>
        </aside>
      ) : result.monthlySavingsUSD < 50 ? (
        <aside className="report-note">
          <h3>Your current setup looks efficient for these assumptions.</h3>
          <p>Estimated savings are under $50/month. The result does not assume savings that the pricing math does not support.</p>
        </aside>
      ) : null}

      <LeadCapture
        reportId={reportId}
        mode={result.monthlySavingsUSD > 1_000
          ? "meterline_call"
          : result.monthlySavingsUSD < 50
            ? "price_alert"
            : "report"}
      />
    </section>
  );
}
