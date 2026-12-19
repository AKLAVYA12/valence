import { NextResponse } from "next/server";
import { z } from "zod";
import { isWithinRateLimit, readJsonBody, RequestBodyTooLargeError } from "@/lib/server/apiProtection";
import { createLead, getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";

const leadSchema = z.object({
  email: z.string().trim().email().max(254),
  reportId: z.string().uuid().nullable().optional(),
  company: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  spendBand: z.enum(["under-1k", "1k-10k", "10k-50k", "50k-plus", "unsure"]).optional(),
  interestType: z.enum(["report", "price_alert", "meterline_call"]).optional().default("report"),
  consent: z.literal(true),
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Email saving is not configured yet." }, { status: 503 });
  }

  try {
    const allowed = await isWithinRateLimit(request, "lead-capture", 5, 60 * 60);
    if (!allowed) return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });

    let body: unknown;
    try {
      body = await readJsonBody(request, 8_000);
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return NextResponse.json({ error: "Lead request is too large." }, { status: 413 });
      }
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

    const { email, reportId = null, company = "", role = "", spendBand, interestType } = parsed.data;
    if (reportId && !(await getPublicReport(reportId))) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    await createLead({
      reportId,
      email: email.toLowerCase(),
      company: company || null,
      role: role || null,
      spendBand: spendBand ?? null,
      interestType,
    });

    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const appBaseUrl = process.env.APP_BASE_URL;
    let emailSent = false;

    if (resendKey && from && appBaseUrl && reportId) {
      try {
        const baseUrl = new URL(appBaseUrl);
        const reportUrl = new URL(`/reports/${reportId}`, baseUrl).toString();
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [email],
            subject: "Your VALENCE LLM cost report",
            html: `<p>Your VALENCE report is ready.</p><p><a href="${escapeHtml(reportUrl)}">View your public cost report</a></p><p>The report link shows workload and estimated savings only. Your email and company details are stored separately.</p>`,
            text: `Your VALENCE report is ready: ${reportUrl}`,
          }),
        });
        emailSent = response.ok;
        if (!response.ok) console.error("Resend request failed:", response.status);
      } catch (error) {
        console.error("Transactional email failed:", error instanceof Error ? error.message : "unknown error");
      }
    }

    return NextResponse.json({
      saved: true,
      emailSent,
      message: emailSent
        ? "Your email is saved and the report link has been sent."
        : "Your email is saved, but report email delivery is not configured or is temporarily unavailable.",
    });
  } catch (error) {
    console.error("Lead capture failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not save your email right now." }, { status: 503 });
  }
}
