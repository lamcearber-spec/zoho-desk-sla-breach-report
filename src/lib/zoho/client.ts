import type { BusinessCalendar, Weekday, ZohoAccount, ZohoTicket } from "./types";

export interface ZohoClientConfig {
  apiDomain: string;
  orgId: string;
  oauthToken: string;
}

interface ZohoListResponse<T> {
  data?: T[];
}

interface ZohoAccountPayload {
  id: string;
  accountName?: string;
  name?: string;
  website?: string;
}

interface ZohoTicketPayload {
  id: string;
  ticketNumber?: string;
  subject?: string;
  accountId?: string;
  contact?: {
    account?: {
      id?: string;
      accountName?: string;
    };
  };
  priority?: string | null;
  category?: string | null;
  status?: string;
  createdTime?: string;
  responseDueDate?: string | null;
  customerResponseTime?: string | null;
  dueDate?: string | null;
  closedTime?: string | null;
  webUrl?: string;
}

interface ZohoBusinessHoursPayload {
  id?: string;
  type?: "24X7" | "SPECIFIC" | "CUSTOM";
  timeZone?: string;
  timezone?: string;
  businessTimes?: Array<{
    day?: string;
    timeSlots?: Array<{
      startTime?: string;
      endTime?: string;
    }>;
  }>;
  holidayLists?: Array<{
    holidays?: Array<{
      date?: string;
    }>;
  }>;
}

export class ZohoDeskClient {
  private readonly baseUrl: string;
  private readonly headers: HeadersInit;

  constructor(config: ZohoClientConfig) {
    this.baseUrl = `${config.apiDomain.replace(/\/$/, "")}/api/v1`;
    this.headers = {
      accept: "application/json",
      orgId: config.orgId,
      authorization: `Zoho-oauthtoken ${config.oauthToken}`
    };
  }

  async listTickets(params: { accountId: string; from: string; to: string }): Promise<ZohoTicket[]> {
    const query = new URLSearchParams({
      from: "0",
      limit: "100",
      sortBy: "createdTime"
    });
    const payload = await this.get<ZohoListResponse<ZohoTicketPayload>>(`/tickets?${query}`);

    return (payload.data ?? [])
      .map(mapTicket)
      .filter((ticket) => ticket.accountId === params.accountId)
      .filter((ticket) => ticket.createdTime >= params.from && ticket.createdTime < params.to);
  }

  async listAccounts(): Promise<ZohoAccount[]> {
    const payload = await this.get<ZohoListResponse<ZohoAccountPayload>>("/accounts?from=0&limit=100");

    return (payload.data ?? []).map((account) => ({
      id: account.id,
      name: account.accountName ?? account.name ?? `Account ${account.id}`,
      domain: account.website
    }));
  }

  async getBusinessHours(id: string): Promise<BusinessCalendar> {
    const payload = await this.get<ZohoBusinessHoursPayload>(`/businessHours/${encodeURIComponent(id)}`);
    const weeklyHours: BusinessCalendar["weeklyHours"] = {};

    for (const day of payload.businessTimes ?? []) {
      const weekday = normalizeWeekday(day.day);
      if (!weekday) {
        continue;
      }

      weeklyHours[weekday] = (day.timeSlots ?? [])
        .filter((slot) => slot.startTime && slot.endTime)
        .map((slot) => ({ start: slot.startTime as string, end: slot.endTime as string }));
    }

    const holidays =
      payload.holidayLists?.flatMap((list) => list.holidays?.map((holiday) => holiday.date).filter(Boolean) as string[]) ?? [];

    return {
      timezone: payload.timeZone ?? payload.timezone ?? "UTC",
      type: payload.type === "24X7" ? "24x7" : "custom",
      weeklyHours,
      holidays
    };
  }

  private async get<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "GET",
      headers: this.headers
    });

    if (!response.ok) {
      throw new Error(`Zoho Desk GET ${path} failed with ${response.status}`);
    }

    return (await response.json()) as T;
  }
}

export function zohoConfigFromEnv(): ZohoClientConfig | null {
  const oauthToken = process.env.ZOHO_DESK_OAUTH_TOKEN?.trim();
  const orgId = process.env.ZOHO_DESK_ORG_ID?.trim();
  const apiDomain = process.env.ZOHO_DESK_API_DOMAIN?.trim() || "https://desk.zoho.com";

  if (!oauthToken || !orgId) {
    return null;
  }

  return { apiDomain, orgId, oauthToken };
}

function mapTicket(ticket: ZohoTicketPayload): ZohoTicket {
  const accountId = ticket.accountId ?? ticket.contact?.account?.id ?? "";

  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber ?? ticket.id,
    subject: ticket.subject ?? `Ticket ${ticket.ticketNumber ?? ticket.id}`,
    accountId,
    policyId: "sla-enterprise",
    businessCalendarId: process.env.ZOHO_DESK_BUSINESS_HOURS_ID?.trim() || "emea",
    priority: ticket.priority,
    category: ticket.category,
    status: ticket.status,
    createdTime: ticket.createdTime ?? new Date().toISOString(),
    responseDueAt: ticket.responseDueDate,
    firstRespondedAt: ticket.customerResponseTime,
    resolutionDueAt: ticket.dueDate,
    closedTime: ticket.closedTime,
    url: ticket.webUrl
  };
}

function normalizeWeekday(value: string | undefined): Weekday | null {
  if (!value) {
    return null;
  }

  const normalized = value.toLowerCase();
  const weekdays: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

  return weekdays.includes(normalized as Weekday) ? (normalized as Weekday) : null;
}
