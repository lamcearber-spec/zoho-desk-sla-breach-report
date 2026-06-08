import { describe, expect, it } from "vitest";
import { buildEvidencePack } from "./evidence";
import {
  fixtureAccounts,
  fixtureCalendars,
  fixtureContract,
  fixtureCreditTiers,
  fixturePolicies,
  fixtureTickets
} from "./fixtures";

describe("buildEvidencePack", () => {
  it("builds a per-account Zoho Desk SLA exhibit with business-hours-aware breach overage", () => {
    const pack = buildEvidencePack({
      accountId: "acc-501",
      accounts: fixtureAccounts,
      calendars: fixtureCalendars,
      contract: fixtureContract,
      policies: fixturePolicies,
      tickets: fixtureTickets,
      creditTiers: fixtureCreditTiers
    });

    expect(pack.account.name).toBe("Acme Robotics");
    expect(pack.summary.totalTargets).toBe(6);
    expect(pack.summary.metTargets).toBe(4);
    expect(pack.summary.breachedTargets).toBe(2);
    expect(pack.summary.attainmentPct).toBe(67);
    expect(pack.summary.creditPct).toBe(10);
    expect(pack.breaches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ticketNumber: "1002",
          metric: "first_response",
          dueAt: "2026-05-11T15:30:00+02:00",
          completedAt: "2026-05-12T10:15:00+02:00",
          overageMinutes: 165
        }),
        expect.objectContaining({
          ticketNumber: "1003",
          metric: "resolution",
          dueAt: "2026-05-13T16:00:00+02:00",
          completedAt: "2026-05-15T10:00:00+02:00",
          overageMinutes: 120
        })
      ])
    );
  });

  it("keeps a no-breach month customer-ready instead of emitting empty errors", () => {
    const pack = buildEvidencePack({
      accountId: "acc-502",
      accounts: fixtureAccounts,
      calendars: fixtureCalendars,
      contract: fixtureContract,
      policies: fixturePolicies,
      tickets: fixtureTickets,
      creditTiers: fixtureCreditTiers
    });

    expect(pack.summary.attainmentPct).toBe(100);
    expect(pack.summary.creditPct).toBe(0);
    expect(pack.breaches).toEqual([]);
  });
});
