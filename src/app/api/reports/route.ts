import { NextResponse } from "next/server";
import { workloadsSchema } from "@/lib/workloadSchema";
import { calculatePortfolioResults } from "@/lib/portfolioEngine";
import { isWithinRateLimit, readJsonBody, RequestBodyTooLargeError } from "@/lib/server/apiProtection";
import {
  createPublicReport,
  isSupabaseConfigured,
  type PublicReportData,
} from "@/lib/server/supabase";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Report sharing is unavailable until the server database is configured." },
      { status: 503 }
    );
  }

  try {
    const withinLimit = await isWithinRateLimit(request, "create-report", 30, 60 * 60);
    if (!withinLimit) {
      return NextResponse.json({ error: "Too many reports. Try again later." }, { status: 429 });
    }

    let body: unknown;
    try {
      body = await readJsonBody(request, 100_000);
    } catch (error) {
      if (error instanceof RequestBodyTooLargeError) {
        return NextResponse.json({ error: "Report request is too large." }, { status: 413 });
      }
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const workloadsResult = workloadsSchema.safeParse(
      typeof body === "object" && body !== null && "workloads" in body
        ? body.workloads
        : undefined
    );
    if (!workloadsResult.success) {
      return NextResponse.json({ error: "Workload data is invalid." }, { status: 400 });
    }

    const result = calculatePortfolioResults(workloadsResult.data);
    if (!result) {
      return NextResponse.json({ error: "Could not calculate this report." }, { status: 422 });
    }

    const publicData: PublicReportData = {
      workloads: workloadsResult.data,
      result,
    };
    const report = await createPublicReport(publicData);
    return NextResponse.json({ id: report.id, createdAt: report.createdAt }, { status: 201 });
  } catch (error) {
    console.error("Report creation failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not save this report right now." }, { status: 503 });
  }
}
