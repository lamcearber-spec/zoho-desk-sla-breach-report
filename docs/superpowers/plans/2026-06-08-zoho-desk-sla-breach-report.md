# Zoho Desk SLA Breach Evidence Pack Implementation Plan

## Goal

Build a read-only Zoho Desk marketplace extension MVP that generates per-account SLA attainment and
breach evidence packs.

## Architecture

A Next.js App Router app renders a fixture-backed dashboard by default and isolates live Zoho Desk
access behind read-only client functions. The core evidence engine is pure TypeScript so attainment,
business-hours overage, credit tiers, CSV export, and period math are testable without Zoho credentials.

The Zoho extension shell embeds the hosted dashboard as a `desk.topband` widget.

## Deliverables

- `src/lib/zoho/types.ts`: shared account, ticket, policy, calendar, and evidence types.
- `src/lib/zoho/business-hours.ts`: business-hours-aware minute calculation.
- `src/lib/zoho/evidence.ts`: deterministic report builder.
- `src/lib/zoho/export.ts`: CSV and printable HTML export.
- `src/lib/zoho/client.ts`: GET-only Zoho Desk API boundary.
- `src/components/SlaEvidenceDashboard.tsx`: reviewer-ready dashboard.
- `zoho_extension/plugin-manifest.json`: Zoho Desk extension manifest.
- `zoho_extension/app/widget.html`: hosted dashboard iframe shell.
- `docs/zoho-marketplace-submission.md`: listing copy and reviewer notes.

## Tests

- Business-hours calculations skip holidays and off-hours.
- Evidence pack computes target counts, breaches, attainment, and credit tiers.
- CSV export includes the expected breach rows.
- Zoho client maps read-only API responses.
- Dashboard renders core summary, links, and Zoho positioning.

## Release Checklist

- Install dependencies after removing copied marketplace tooling from the scaffold.
- Run unit tests, typecheck, and production build.
- Validate and pack the Zoho extension with ZET.
- Verify fixture dashboard, CSV, printable report, privacy, pricing, terms, and support pages.
- Commit the project and create a release zip.
