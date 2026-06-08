export type SlaMetric =
  | "first_response"
  | "resolution"
  | string;

export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface BusinessHourRange {
  start: string;
  end: string;
}

export interface BusinessCalendar {
  timezone: string;
  type?: "24x7" | "specific" | "custom";
  weeklyHours: Partial<Record<Weekday, BusinessHourRange[]>>;
  holidays: string[];
}

export interface SlaPolicy {
  id: string;
  name: string;
  description?: string;
  businessCalendarId: string;
  firstResponseTargetMinutes?: number;
  resolutionTargetMinutes?: number;
}

export interface ZohoAccount {
  id: string;
  name: string;
  domain?: string;
}

export interface ZohoTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  accountId: string;
  policyId: string;
  businessCalendarId?: string;
  priority?: string | null;
  category?: string | null;
  status?: string;
  createdTime: string;
  firstRespondedAt?: string | null;
  closedTime?: string | null;
  responseDueAt?: string | null;
  resolutionDueAt?: string | null;
  responseBreached?: boolean;
  resolutionBreached?: boolean;
  url?: string;
}

export interface CreditTier {
  belowAttainmentPct: number;
  creditPct: number;
  label: string;
}

export interface ContractPeriod {
  start: string;
  end: string;
  label: string;
  customerLogo?: string;
  schedulerDay: number;
}

export interface EvidenceInput {
  accountId: string;
  contract: ContractPeriod;
  accounts: ZohoAccount[];
  calendars: Record<string, BusinessCalendar>;
  policies: SlaPolicy[];
  tickets: ZohoTicket[];
  creditTiers?: CreditTier[];
}

export interface AttainmentMetric {
  metric: SlaMetric;
  label: string;
  total: number;
  met: number;
  breached: number;
  attainmentPct: number;
}

export interface BreachRecord {
  ticketId: string;
  ticketNumber: string;
  subject: string;
  metric: SlaMetric;
  metricLabel: string;
  policyTitle: string;
  targetMinutes: number;
  dueAt: string;
  completedAt: string | null;
  overageMinutes: number;
  reason: string;
}

export interface EvidencePack {
  generatedAt: string;
  mode: "fixture" | "live";
  account: ZohoAccount;
  organization: ZohoAccount;
  contract: ContractPeriod;
  summary: {
    totalTargets: number;
    metTargets: number;
    breachedTargets: number;
    pendingTargets: number;
    creditPct: number;
    creditLabel: string;
    attainmentPct: number;
  };
  attainmentByMetric: AttainmentMetric[];
  breaches: BreachRecord[];
  methodology: string[];
  policies: SlaPolicy[];
}
