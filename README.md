# Zoho Desk SLA Breach Evidence Pack

Read-only Zoho Desk marketplace extension MVP that generates per-account SLA attainment, dated breach appendices, business-hours-aware overage minutes, and contract-credit evidence packs.

## Local Development

```powershell
pnpm install
pnpm dev
```

Without Zoho Desk credentials the app runs in reviewer-safe fixture mode. To test against a Zoho Desk sandbox, set `ZOHO_DESK_ORG_ID`, `ZOHO_DESK_OAUTH_TOKEN`, and optionally `ZOHO_DESK_API_DOMAIN` / `ZOHO_DESK_BUSINESS_HOURS_ID`.

## Verification

```powershell
pnpm test
pnpm typecheck
pnpm build
```

## Read-Only API Boundary

- `GET /api/v1/tickets`
- `GET /api/v1/accounts`
- `GET /api/v1/businessHours/{id}`

No write endpoints are implemented.
