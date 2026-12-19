type SupabaseConfig = { url: string; apiKey: string; usesSecretApiKey: boolean };

export type PublicReportData = {
  workloads: unknown[];
  result: unknown;
};

function getConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL;
  // New Supabase secret keys are recommended. The old service-role JWT remains
  // supported while existing projects migrate.
  const apiKey =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !apiKey) return null;
  return {
    url: url.replace(/\/$/, ""),
    apiKey,
    usesSecretApiKey: apiKey.startsWith("sb_secret_"),
  };
}

export function isSupabaseConfigured() {
  return getConfig() !== null;
}

async function databaseRequest(path: string, init: RequestInit = {}) {
  const config = getConfig();
  if (!config) throw new Error("Supabase server configuration is missing.");

  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.apiKey,
      // New sb_secret_ keys are API keys, not JWTs. Supabase rejects them
      // in the Authorization header, so only send them as `apikey`.
      ...(config.usesSecretApiKey
        ? {}
        : { Authorization: `Bearer ${config.apiKey}` }),
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    // Avoid returning the database body because it can contain internal details.
    throw new Error(`Supabase request failed (${response.status}).`);
  }
  const responseText = await response.text();
  return responseText ? JSON.parse(responseText) : null;
}

export async function createPublicReport(publicData: PublicReportData) {
  const rows = await databaseRequest("reports?select=id,created_at", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ public_data: publicData }),
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row?.id) throw new Error("Report was not created.");
  return { id: String(row.id), createdAt: String(row.created_at) };
}

export async function getPublicReport(id: string) {
  const query = new URLSearchParams({
    select: "id,public_data,created_at",
    id: `eq.${id}`,
    limit: "1",
  });
  const rows = await databaseRequest(`reports?${query.toString()}`);
  return Array.isArray(rows) ? rows[0] ?? null : null;
}

export type NewLead = {
  reportId: string | null;
  email: string;
  company: string | null;
  role: string | null;
  spendBand: string | null;
  interestType: "report" | "price_alert" | "meterline_call";
};

export async function createLead(lead: NewLead) {
  await databaseRequest("leads", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      report_id: lead.reportId,
      email: lead.email,
      company: lead.company,
      role: lead.role,
      spend_band: lead.spendBand,
      interest_type: lead.interestType,
      consent_at: new Date().toISOString(),
    }),
  });
}

export async function callDatabaseFunction<T>(
  functionName: string,
  body: Record<string, unknown>
): Promise<T> {
  return databaseRequest(`rpc/${functionName}`, {
    method: "POST",
    body: JSON.stringify(body),
  }) as Promise<T>;
}
