import type { BusinessCalendar, ContractPeriod, CreditTier, SlaPolicy, ZohoAccount, ZohoTicket } from "./types";

export const fixtureContract: ContractPeriod = {
  start: "2026-05-01T00:00:00Z",
  end: "2026-06-01T00:00:00Z",
  label: "May 2026",
  customerLogo: "Acme Robotics",
  schedulerDay: 2
};

export const fixtureCalendars: Record<string, BusinessCalendar> = {
  emea: {
    timezone: "Europe/Berlin",
    weeklyHours: {
      monday: [{ start: "09:00", end: "17:00" }],
      tuesday: [{ start: "09:00", end: "17:00" }],
      wednesday: [{ start: "09:00", end: "17:00" }],
      thursday: [{ start: "09:00", end: "17:00" }],
      friday: [{ start: "09:00", end: "17:00" }]
    },
    holidays: ["2026-05-14"]
  }
};

export const fixtureAccounts: ZohoAccount[] = [
  {
    id: "acc-501",
    name: "Acme Robotics",
    domain: "acme.example"
  },
  {
    id: "acc-502",
    name: "Northwind Health",
    domain: "northwind.example"
  }
];

export const fixturePolicies: SlaPolicy[] = [
  {
    id: "sla-enterprise",
    name: "Enterprise Desk SLA",
    description: "B2B enterprise customers with monthly credit clauses.",
    businessCalendarId: "emea",
    firstResponseTargetMinutes: 30,
    resolutionTargetMinutes: 240
  }
];

export const fixtureCreditTiers: CreditTier[] = [
  { belowAttainmentPct: 95, creditPct: 5, label: "Standard SLA credit" },
  { belowAttainmentPct: 80, creditPct: 10, label: "Enhanced SLA credit" }
];

export const fixtureTickets: ZohoTicket[] = [
  {
    id: "t-1001",
    ticketNumber: "1001",
    subject: "Robot fleet telemetry delayed",
    accountId: "acc-501",
    policyId: "sla-enterprise",
    businessCalendarId: "emea",
    priority: "High",
    category: "Telemetry",
    status: "Closed",
    createdTime: "2026-05-05T09:00:00+02:00",
    responseDueAt: "2026-05-05T09:30:00+02:00",
    firstRespondedAt: "2026-05-05T09:18:00+02:00",
    resolutionDueAt: "2026-05-05T13:00:00+02:00",
    closedTime: "2026-05-05T12:42:00+02:00"
  },
  {
    id: "t-1002",
    ticketNumber: "1002",
    subject: "Warehouse controller offline during shift change",
    accountId: "acc-501",
    policyId: "sla-enterprise",
    businessCalendarId: "emea",
    priority: "High",
    category: "Field hardware",
    status: "Closed",
    createdTime: "2026-05-11T15:00:00+02:00",
    responseDueAt: "2026-05-11T15:30:00+02:00",
    firstRespondedAt: "2026-05-12T10:15:00+02:00",
    responseBreached: true,
    resolutionDueAt: "2026-05-12T12:00:00+02:00",
    closedTime: "2026-05-12T11:05:00+02:00"
  },
  {
    id: "t-1003",
    ticketNumber: "1003",
    subject: "Invoice API timeout blocking procurement",
    accountId: "acc-501",
    policyId: "sla-enterprise",
    businessCalendarId: "emea",
    priority: "High",
    category: "API",
    status: "Closed",
    createdTime: "2026-05-13T12:00:00+02:00",
    responseDueAt: "2026-05-13T12:30:00+02:00",
    firstRespondedAt: "2026-05-13T12:20:00+02:00",
    resolutionDueAt: "2026-05-13T16:00:00+02:00",
    closedTime: "2026-05-15T10:00:00+02:00",
    resolutionBreached: true
  },
  {
    id: "t-2001",
    ticketNumber: "2001",
    subject: "Clinical portal welcome email delayed",
    accountId: "acc-502",
    policyId: "sla-enterprise",
    businessCalendarId: "emea",
    priority: "Normal",
    category: "Onboarding",
    status: "Closed",
    createdTime: "2026-05-06T08:00:00+02:00",
    responseDueAt: "2026-05-06T09:30:00+02:00",
    firstRespondedAt: "2026-05-06T09:25:00+02:00",
    resolutionDueAt: "2026-05-06T13:00:00+02:00",
    closedTime: "2026-05-06T11:35:00+02:00"
  }
];
