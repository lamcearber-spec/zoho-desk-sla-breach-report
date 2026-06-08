import { ZohoDeskClient, zohoConfigFromEnv } from "./client";
import { buildEvidencePack } from "./evidence";
import {
  fixtureAccounts,
  fixtureCalendars,
  fixtureContract,
  fixtureCreditTiers,
  fixturePolicies,
  fixtureTickets
} from "./fixtures";
import type { ContractPeriod, EvidencePack, SlaPolicy } from "./types";

export interface ReportRequest {
  accountId?: string;
  contract?: ContractPeriod;
}

export async function buildSlaReport(request: ReportRequest = {}): Promise<EvidencePack> {
  const config = zohoConfigFromEnv();
  const accountId = request.accountId ?? fixtureAccounts[0].id;
  const contract = request.contract ?? fixtureContract;

  if (!config) {
    return buildEvidencePack({
      accountId,
      accounts: fixtureAccounts,
      calendars: fixtureCalendars,
      contract,
      policies: fixturePolicies,
      tickets: fixtureTickets,
      creditTiers: fixtureCreditTiers
    });
  }

  const client = new ZohoDeskClient(config);
  const businessHoursId = process.env.ZOHO_DESK_BUSINESS_HOURS_ID?.trim() || "emea";
  const [accounts, tickets, calendar] = await Promise.all([
    client.listAccounts(),
    client.listTickets({ accountId, from: contract.start, to: contract.end }),
    client.getBusinessHours(businessHoursId)
  ]);
  const policies: SlaPolicy[] = fixturePolicies.map((policy) => ({ ...policy, businessCalendarId: businessHoursId }));
  const pack = buildEvidencePack({
    accountId,
    accounts,
    calendars: { [businessHoursId]: calendar },
    contract,
    policies,
    tickets,
    creditTiers: fixtureCreditTiers
  });

  return { ...pack, mode: "live" };
}
