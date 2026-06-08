import { SlaEvidenceDashboard } from "@/components/SlaEvidenceDashboard";
import { buildSlaReport } from "@/lib/zoho/report";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function Home({ searchParams }: { searchParams?: Promise<SearchParams> | SearchParams } = {}) {
  const params = searchParams ? await searchParams : {};
  const accountId = firstParam(params.accountId) ?? "acc-501";
  const pack = await buildSlaReport({ accountId });

  return <SlaEvidenceDashboard pack={pack} />;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
