import { evidencePackToPrintableHtml } from "@/lib/zoho/export";
import { buildSlaReport } from "@/lib/zoho/report";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const accountId = searchParams.get("accountId") ?? "acc-501";
  const pack = await buildSlaReport({ accountId });

  return new Response(evidencePackToPrintableHtml(pack), {
    headers: {
      "content-type": "text/html; charset=utf-8"
    }
  });
}
