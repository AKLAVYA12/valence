import { NextResponse } from "next/server";
import { getPublicReport, isSupabaseConfigured } from "@/lib/server/supabase";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Report storage is not configured." }, { status: 503 });
  }

  try {
    const report = await getPublicReport(id);
    if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
    return NextResponse.json(
      { id: report.id, data: report.public_data, createdAt: report.created_at },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } }
    );
  } catch (error) {
    console.error("Report lookup failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Report could not be loaded." }, { status: 503 });
  }
}
