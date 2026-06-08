import type { EvidencePack } from "./types";

export function evidencePackToCsv(pack: EvidencePack): string {
  const header = [
    "account",
    "period",
    "ticket_number",
    "subject",
    "metric",
    "policy",
    "target_minutes",
    "due_at",
    "completed_at",
    "overage_minutes",
    "credit_pct",
    "reason"
  ].join(",");

  const rows = pack.breaches.map((breach) =>
    [
      csvCell(pack.account.name),
      csvCell(pack.contract.label),
      String(breach.ticketNumber),
      csvQuoted(breach.subject),
      csvCell(breach.metricLabel),
      csvQuoted(breach.policyTitle),
      String(breach.targetMinutes),
      breach.dueAt,
      breach.completedAt ?? "",
      String(breach.overageMinutes),
      String(pack.summary.creditPct),
      csvQuoted(breach.reason)
    ].join(",")
  );

  return [header, ...rows].join("\n");
}

export function evidencePackToPrintableHtml(pack: EvidencePack): string {
  const breachRows =
    pack.breaches.length > 0
      ? pack.breaches
          .map(
            (breach) => `<tr>
  <td>#${escapeHtml(breach.ticketNumber)}</td>
  <td>${escapeHtml(breach.subject)}</td>
  <td>${escapeHtml(breach.metricLabel)}</td>
  <td>${breach.targetMinutes} min</td>
  <td>${formatDateTime(breach.dueAt)}</td>
  <td>${formatDateTime(breach.completedAt ?? "")}</td>
  <td>${breach.overageMinutes} min</td>
  <td>${escapeHtml(breach.reason)}</td>
</tr>`
          )
          .join("")
      : `<tr><td colspan="8">No confirmed SLA breaches for this period.</td></tr>`;

  const metricRows = pack.attainmentByMetric
    .map(
      (metric) => `<tr>
  <td>${escapeHtml(metric.label)}</td>
  <td>${metric.total}</td>
  <td>${metric.met}</td>
  <td>${metric.breached}</td>
  <td>${metric.attainmentPct}%</td>
</tr>`
    )
    .join("");

  const methodology = pack.methodology.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(pack.account.name)} SLA Breach Evidence Pack</title>
  <style>
    body { color: #16211f; font-family: Arial, sans-serif; margin: 36px; }
    h1 { font-size: 28px; margin: 0 0 8px; }
    h2 { font-size: 18px; margin-top: 28px; }
    .summary { border: 1px solid #d9e4df; display: grid; gap: 12px; grid-template-columns: repeat(5, 1fr); margin: 20px 0; padding: 16px; }
    .summary strong { display: block; font-size: 24px; }
    .muted { color: #5d6a67; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid #d9e4df; font-size: 12px; padding: 8px; text-align: left; vertical-align: top; }
    th { color: #5d6a67; }
  </style>
</head>
<body>
  <h1>${escapeHtml(pack.account.name)} SLA Breach Evidence Pack</h1>
  <p class="muted">${escapeHtml(pack.contract.label)} · generated ${formatDateTime(pack.generatedAt)}</p>
  <section class="summary">
    <div><span class="muted">Headline</span><strong>${pack.summary.attainmentPct}% SLA attainment</strong></div>
    <div><span class="muted">Targets</span><strong>${pack.summary.totalTargets}</strong></div>
    <div><span class="muted">Met</span><strong>${pack.summary.metTargets}</strong></div>
    <div><span class="muted">Breached</span><strong>${pack.summary.breachedTargets}</strong></div>
    <div><span class="muted">Credit</span><strong>${pack.summary.creditPct}% contract credit</strong></div>
  </section>
  <h2>Attainment by metric</h2>
  <table>
    <thead><tr><th>Metric</th><th>Targets</th><th>Met</th><th>Breached</th><th>Attainment</th></tr></thead>
    <tbody>${metricRows}</tbody>
  </table>
  <h2>Dated breach appendix</h2>
  <table>
    <thead><tr><th>Ticket</th><th>Subject</th><th>Metric</th><th>Target</th><th>Due</th><th>Completed</th><th>Overage</th><th>Reason signal</th></tr></thead>
    <tbody>${breachRows}</tbody>
  </table>
  <h2>Methodology</h2>
  <ol>${methodology}</ol>
</body>
</html>`;
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? csvQuoted(value) : value;
}

function csvQuoted(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDateTime(value: string): string {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}
