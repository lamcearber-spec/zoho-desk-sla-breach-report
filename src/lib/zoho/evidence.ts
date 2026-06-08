import { overageMinutes } from "./business-hours";
import type {
  AttainmentMetric,
  BreachRecord,
  BusinessCalendar,
  CreditTier,
  EvidenceInput,
  EvidencePack,
  SlaMetric,
  SlaPolicy,
  ZohoTicket
} from "./types";

const METRIC_LABELS: Record<string, string> = {
  first_response: "First response",
  resolution: "Resolution"
};

const METRIC_ORDER = ["first_response", "resolution"];

export function buildEvidencePack(input: EvidenceInput): EvidencePack {
  const account = input.accounts.find((item) => item.id === input.accountId);
  if (!account) {
    throw new Error(`Account ${input.accountId} was not found`);
  }

  const periodStart = new Date(input.contract.start).getTime();
  const periodEnd = new Date(input.contract.end).getTime();
  const policiesById = new Map(input.policies.map((policy) => [policy.id, policy]));
  const accountTickets = input.tickets
    .filter((ticket) => ticket.accountId === input.accountId)
    .filter((ticket) => isInPeriod(ticket.createdTime, periodStart, periodEnd));

  const targets = accountTickets.flatMap((ticket) => targetsForTicket(ticket, policiesById.get(ticket.policyId), input.calendars));
  const attainmentByMetric = summarizeMetrics(targets);
  const breaches = targets.filter((target) => target.breached).map((target) => target.breach);
  const metTargets = targets.filter((target) => target.met).length;
  const breachedTargets = breaches.length;
  const totalTargets = targets.length;
  const pendingTargets = totalTargets - metTargets - breachedTargets;
  const attainmentPct = percentage(metTargets, totalTargets);
  const credit = creditFor(attainmentPct, input.creditTiers ?? []);

  return {
    generatedAt: new Date().toISOString(),
    mode: "fixture",
    account,
    organization: account,
    contract: input.contract,
    summary: {
      totalTargets,
      metTargets,
      breachedTargets,
      pendingTargets,
      attainmentPct,
      creditPct: credit.creditPct,
      creditLabel: credit.label
    },
    attainmentByMetric,
    breaches,
    methodology: [
      "Targets are counted from read-only Zoho Desk ticket SLA due timestamps inside the selected contract period.",
      "First-response attainment compares responseDueDate with the first agent response timestamp.",
      "Resolution attainment compares dueDate with closedTime and excludes holidays and non-working hours from overage minutes.",
      "Ticket account is resolved from read-only ticket snapshots so the report can reconcile back to Zoho Desk reports."
    ],
    policies: input.policies
  };
}

export function metricLabel(metric: SlaMetric): string {
  return METRIC_LABELS[metric] ?? titleize(metric);
}

interface TargetSummary {
  metric: SlaMetric;
  met: boolean;
  breached: boolean;
  breach: BreachRecord;
}

function targetsForTicket(
  ticket: ZohoTicket,
  policy: SlaPolicy | undefined,
  calendars: Record<string, BusinessCalendar>
): TargetSummary[] {
  if (!policy) {
    return [];
  }

  const calendar = calendars[ticket.businessCalendarId ?? policy.businessCalendarId];
  if (!calendar) {
    throw new Error(`Business calendar for policy ${policy.id} was not found`);
  }

  return [
    targetFor({
      ticket,
      policy,
      calendar,
      metric: "first_response",
      targetMinutes: policy.firstResponseTargetMinutes,
      dueAt: ticket.responseDueAt,
      completedAt: ticket.firstRespondedAt,
      forceBreached: ticket.responseBreached
    }),
    targetFor({
      ticket,
      policy,
      calendar,
      metric: "resolution",
      targetMinutes: policy.resolutionTargetMinutes,
      dueAt: ticket.resolutionDueAt,
      completedAt: ticket.closedTime,
      forceBreached: ticket.resolutionBreached
    })
  ].filter((target): target is TargetSummary => target !== null);
}

function targetFor(input: {
  ticket: ZohoTicket;
  policy: SlaPolicy;
  calendar: BusinessCalendar;
  metric: SlaMetric;
  targetMinutes: number | undefined;
  dueAt: string | null | undefined;
  completedAt: string | null | undefined;
  forceBreached: boolean | undefined;
}): TargetSummary | null {
  if (!input.targetMinutes || !input.dueAt) {
    return null;
  }

  const overage = overageMinutes({
    dueAt: input.dueAt,
    completedAt: input.completedAt,
    calendar: input.calendar
  });
  const breached = Boolean(input.forceBreached) || overage > 0 || !input.completedAt;
  const met = !breached;

  return {
    metric: input.metric,
    met,
    breached,
    breach: {
      ticketId: input.ticket.id,
      ticketNumber: input.ticket.ticketNumber,
      subject: input.ticket.subject,
      metric: input.metric,
      metricLabel: metricLabel(input.metric),
      policyTitle: input.policy.name,
      targetMinutes: input.targetMinutes,
      dueAt: input.dueAt,
      completedAt: input.completedAt ?? null,
      overageMinutes: overage,
      reason: reasonForTicket(input.ticket)
    }
  };
}

function summarizeMetrics(targets: TargetSummary[]): AttainmentMetric[] {
  const metricNames = [...new Set(targets.map((target) => target.metric))].sort(compareMetrics);

  return metricNames.map((metric) => {
    const metricTargets = targets.filter((target) => target.metric === metric);
    const met = metricTargets.filter((target) => target.met).length;
    const breached = metricTargets.filter((target) => target.breached).length;

    return {
      metric,
      label: metricLabel(metric),
      total: metricTargets.length,
      met,
      breached,
      attainmentPct: percentage(met, metricTargets.length)
    };
  });
}

function creditFor(attainmentPct: number, tiers: CreditTier[]): Pick<CreditTier, "creditPct" | "label"> {
  const sorted = [...tiers].sort((a, b) => a.belowAttainmentPct - b.belowAttainmentPct);
  const tier = sorted.find((item) => attainmentPct < item.belowAttainmentPct);

  return tier ? { creditPct: tier.creditPct, label: tier.label } : { creditPct: 0, label: "No credit" };
}

function reasonForTicket(ticket: ZohoTicket): string {
  const parts = [ticket.priority, ticket.category, ticket.status].filter(Boolean);

  return parts.length > 0 ? `Ticket signals: ${parts.join(", ")}` : "No category or priority signal in read-only ticket snapshot";
}

function percentage(numerator: number, denominator: number): number {
  if (denominator === 0) {
    return 0;
  }

  return Math.round((numerator / denominator) * 100);
}

function compareMetrics(a: SlaMetric, b: SlaMetric): number {
  const indexA = METRIC_ORDER.indexOf(a);
  const indexB = METRIC_ORDER.indexOf(b);

  if (indexA !== -1 || indexB !== -1) {
    return (indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA) - (indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB);
  }

  return a.localeCompare(b);
}

function isInPeriod(time: string, periodStart: number, periodEnd: number): boolean {
  const timestamp = new Date(time).getTime();
  return timestamp >= periodStart && timestamp < periodEnd;
}

function titleize(value: string): string {
  return value
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
