# Zoho Marketplace Submission

## App Identity

- Name: Zoho Desk SLA Breach Evidence Pack
- Marketplace: Zoho Marketplace, Zoho Desk extension
- Package: `release/zoho-desk-sla-breach-report-1.0.0.zip`
- Hosted dashboard: `https://zoho-desk-sla-breach-report.vercel.app`
- Billing posture: flat monthly organization subscription with a 14-day trial

## Short Description

Customer-ready SLA breach evidence packs for Zoho Desk accounts.

## Long Description

Zoho Desk SLA Breach Evidence Pack turns support tickets, SLA due timestamps, account records,
and business-hour calendars into customer-ready monthly proof. The app creates per-account SLA
attainment percentages, a dated breach appendix, business-hours-aware overage minutes, CSV export,
and a printable report for QBRs and contractual service-credit discussions.

The app is intentionally read-only. It does not create, update, delete, or modify tickets, accounts,
contacts, SLA policies, automations, comments, or business-hour settings. It does not read ticket
thread bodies. The value is the evidence layer: applied targets, due timestamps, fulfilled timestamps,
overage minutes, and account-level summaries packaged into a report a CSM or support operations
analyst can send to a customer.

## Search Keywords

Zoho Desk SLA report, SLA breach report, SLA evidence, SLA attainment, customer SLA, account SLA,
service credit, penalty report, support operations, QBR report, business hours SLA

## Data And Scopes

Reviewer-safe fixture mode is available before live Zoho credentials are configured, so reviewers can
inspect the dashboard immediately.

Live mode uses read-only Zoho Desk API access:

- Tickets: `Desk.tickets.READ`
- Accounts and basic metadata: `Desk.basic.READ`
- Business hours: `Desk.automations.READ`

## Methodology

1. Pull tickets for the selected account and report window.
2. Evaluate first-response and resolution due timestamps against configured SLA targets.
3. Count overage minutes only inside the associated business-hours calendar.
4. Treat missing completed timestamps after a due timestamp as an open breach.
5. Calculate attainment as met targets divided by applicable targets.
6. Apply service-credit tiers from the configured contract.
7. Export CSV and printable HTML with ticket-level breach evidence.

## Pricing

- Starter: $49/month for up to 10 customer accounts and manual CSV/PDF exports.
- Pro: $99/month for unlimited accounts, custom branding, and monthly report generation.
- Audit Season Pack: optional one-time $199 setup/reporting support.

All tiers are planned for Zoho Marketplace billing and a 14-day trial.

## Reviewer Notes

- The hosted dashboard works in fixture mode without secrets.
- The extension widget is a `desk.topband` entry that opens the hosted report full-screen in Zoho Desk.
- Public support, privacy, pricing, and terms pages are included.
- The app stores no ticket comments or message bodies.
