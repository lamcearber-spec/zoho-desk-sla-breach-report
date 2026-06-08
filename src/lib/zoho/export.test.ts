import { describe, expect, it } from "vitest";
import { buildEvidencePack } from "./evidence";
import { evidencePackToCsv, evidencePackToPrintableHtml } from "./export";
import {
  fixtureAccounts,
  fixtureCalendars,
  fixtureContract,
  fixtureCreditTiers,
  fixturePolicies,
  fixtureTickets
} from "./fixtures";

const pack = buildEvidencePack({
  accountId: "acc-501",
  accounts: fixtureAccounts,
  calendars: fixtureCalendars,
  contract: fixtureContract,
  policies: fixturePolicies,
  tickets: fixtureTickets,
  creditTiers: fixtureCreditTiers
});

describe("evidence exports", () => {
  it("exports breach rows as CSV with stable Zoho headers and escaped text", () => {
    const csv = evidencePackToCsv(pack);

    expect(csv.split("\n")[0]).toBe(
      "account,period,ticket_number,subject,metric,policy,target_minutes,due_at,completed_at,overage_minutes,credit_pct,reason"
    );
    expect(csv).toContain("Acme Robotics,May 2026,1002");
    expect(csv).toContain('"Warehouse controller offline during shift change"');
    expect(csv).toContain(",165,10,");
  });

  it("renders printable customer-facing HTML with summary, credit, and methodology", () => {
    const html = evidencePackToPrintableHtml(pack);

    expect(html).toContain("<title>Acme Robotics SLA Breach Evidence Pack</title>");
    expect(html).toContain("67% SLA attainment");
    expect(html).toContain("10% contract credit");
    expect(html).toContain("Zoho Desk ticket SLA due timestamps");
  });
});
