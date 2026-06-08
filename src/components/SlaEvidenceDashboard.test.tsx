import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SlaEvidenceDashboard } from "./SlaEvidenceDashboard";
import { buildEvidencePack } from "@/lib/zoho/evidence";
import {
  fixtureAccounts,
  fixtureCalendars,
  fixtureContract,
  fixtureCreditTiers,
  fixturePolicies,
  fixtureTickets
} from "@/lib/zoho/fixtures";

const pack = buildEvidencePack({
  accountId: "acc-501",
  accounts: fixtureAccounts,
  calendars: fixtureCalendars,
  contract: fixtureContract,
  policies: fixturePolicies,
  tickets: fixtureTickets,
  creditTiers: fixtureCreditTiers
});

describe("SlaEvidenceDashboard", () => {
  it("renders the customer SLA report, breach appendix, methodology, and export links", () => {
    render(<SlaEvidenceDashboard pack={pack} />);

    expect(screen.getByRole("heading", { name: "Acme Robotics SLA Breach Evidence Pack" })).toBeInTheDocument();
    expect(screen.getAllByText("67%").length).toBeGreaterThan(1);
    expect(screen.getByText("10%")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dated breach appendix" })).toBeInTheDocument();
    expect(screen.getByText("Warehouse controller offline during shift change")).toBeInTheDocument();
    expect(screen.getAllByText("Zoho Desk", { exact: false }).length).toBeGreaterThan(1);
    expect(screen.getByRole("link", { name: "Download CSV" })).toHaveAttribute(
      "href",
      "/api/report/csv?accountId=acc-501"
    );
    expect(screen.getByRole("link", { name: "Printable report" })).toHaveAttribute(
      "href",
      "/api/report/pdf?accountId=acc-501"
    );
  });
});
