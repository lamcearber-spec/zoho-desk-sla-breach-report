import { evidencePackToCsv } from "@/lib/zoho/export";
import { buildSlaReport } from "@/lib/zoho/report";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const accountId = searchParams.get("accountId") ?? "acc-501";
  const pack = await buildSlaReport({ accountId });

  return new Response(evidencePackToCsv(pack), {
    headers: {
      "content-disposition": `attachment; filename="${pack.account.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-sla-evidence.csv"`,
      "content-type": "text/csv; charset=utf-8"
    }
  });
}
