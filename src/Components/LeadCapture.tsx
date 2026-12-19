"use client";

import { useState } from "react";

type LeadCaptureProps = {
  reportId: string | null;
  mode: "report" | "price_alert" | "meterline_call";
};

export default function LeadCapture({ reportId, mode }: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("unsure");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand,
          reportId,
          interestType: mode,
          consent,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save your email.");
      setMessage(data.message);
      setEmail("");
      setConsent(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your email.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="lead-capture" aria-labelledby="lead-title">
      <div>
        <p className="eyebrow">SAVE YOUR RESULTS</p>
        <h3 id="lead-title">
          {mode === "price_alert"
            ? "Want to know when prices change?"
            : mode === "meterline_call"
              ? "Ask Meterline about committed capacity"
              : "Get the report link by email"}
        </h3>
        <p className="muted">
          {mode === "price_alert"
            ? "We’ll record your interest in price alerts for this model stack. Price alerts are not yet automated."
            : mode === "meterline_call"
              ? "Submit your details to request a Meterline conversation. Your contact information stays out of the public report."
              : "Your email and company details are kept in private lead storage; they are not included in the public report."}
        </p>
      </div>
      <form onSubmit={submit}>
        <label>Email<input type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <div className="form-grid">
          <label>Company (optional)<input maxLength={120} value={company} onChange={(event) => setCompany(event.target.value)} /></label>
          <label>Role (optional)<input maxLength={100} value={role} onChange={(event) => setRole(event.target.value)} /></label>
        </div>
        <label>Approximate monthly LLM spend
          <select value={spendBand} onChange={(event) => setSpendBand(event.target.value)}>
            <option value="unsure">Not sure / prefer not to say</option>
            <option value="under-1k">Under $1,000</option>
            <option value="1k-10k">$1,000–$10,000</option>
            <option value="10k-50k">$10,000–$50,000</option>
            <option value="50k-plus">$50,000+</option>
          </select>
        </label>
        <label className="consent-field">
          <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          {mode === "meterline_call"
            ? "I agree to be contacted by Meterline about committed capacity."
            : mode === "price_alert"
              ? "I agree that VALENCE may store this request and contact me if price alerts become available."
              : "I agree to receive the requested report link by email."}
        </label>
        <button type="submit" disabled={saving}>
          {saving
            ? "Saving…"
            : mode === "price_alert"
              ? "Save my price-alert interest"
              : mode === "meterline_call"
                ? "Request a Meterline call"
                : "Email me the report"}
        </button>
      </form>
      {message && <p className="form-status" role="status">{message}</p>}
    </section>
  );
}
