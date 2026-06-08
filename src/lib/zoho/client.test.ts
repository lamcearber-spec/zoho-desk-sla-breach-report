import { afterEach, describe, expect, it, vi } from "vitest";
import { ZohoDeskClient } from "./client";
import { buildSlaReport } from "./report";

describe("ZohoDeskClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("uses only GET requests for the read-only Zoho Desk API boundary", async () => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
      if (url.includes("/api/v1/tickets")) {
        return jsonResponse({ data: [] });
      }

      if (url.includes("/api/v1/accounts")) {
        return jsonResponse({ data: [] });
      }

      if (url.includes("/api/v1/businessHours/")) {
        return jsonResponse({ id: "emea", name: "EMEA", businessTimes: [], holidayLists: [] });
      }

      throw new Error(`Unexpected URL ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = new ZohoDeskClient({
      apiDomain: "https://desk.zoho.com",
      orgId: "123",
      oauthToken: "token"
    });

    await client.listTickets({ accountId: "acc-501", from: "2026-05-01", to: "2026-06-01" });
    await client.listAccounts();
    await client.getBusinessHours("emea");

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls.every(([, init]) => init?.method === "GET")).toBe(true);
  });

  it("builds a fixture report when Zoho credentials are not configured", async () => {
    vi.stubEnv("ZOHO_DESK_OAUTH_TOKEN", "");
    vi.stubEnv("ZOHO_DESK_ORG_ID", "");

    const report = await buildSlaReport({ accountId: "acc-501" });

    expect(report.mode).toBe("fixture");
    expect(report.account.name).toBe("Acme Robotics");
  });
});

function jsonResponse(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    headers: {
      "content-type": "application/json"
    },
    status: 200
  });
}
