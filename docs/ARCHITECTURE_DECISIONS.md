# Architecture Decisions — VH Uomo

## ADR-001: Preserve Next.js experience; extract backend incrementally
**Status:** Accepted as migration direction; implementation pending.

- Frontend remains Next.js App Router + React + TypeScript + Tailwind CSS.
- Backend target is Laravel 13 REST API (PHP 8.3+), documented with OpenAPI 3.1.
- PostgreSQL remains the system of record.
- Use versioned routes under `/api/v1`; use Laravel Sanctum for first-party session authentication, CSRF protection and role-aware authorization.
- Next.js must call typed API clients; do not duplicate pricing, stock, order, membership or appointment rules in browser code.
- Keep existing server actions active until API parity tests pass. Cut over one bounded domain at a time with rollback capability.

## ADR-002: Data and migration safety
- Inventory current tables, constraints, indexes and seeded records before schema work.
- Convert schema creation to ordered Laravel migrations only after schema parity is documented.
- Do not drop, rename or reinterpret existing columns in the first migration wave.
- Add dual-read/dual-write only when transaction and idempotency semantics are defined and observable.
- Back up and restore-test before production migrations.

## ADR-003: Localization
- Canonical locales: `en`, `ar`; content fields remain explicitly localized.
- UI locale is resolved from locale-prefixed routes or a persisted preference; API requests carry `Accept-Language` and explicit locale where needed.
- Every response returns locale-neutral domain values plus translated content fields; no mixed-direction strings.
- Set `lang` and `dir` at document root; use logical CSS properties and locale-appropriate fonts.

## ADR-004: Commerce integrity
- All prices are integer minor units; currency and tax policy are explicit.
- Recalculate totals, discounts, shipping and stock on the server within a database transaction.
- Checkout uses idempotency keys; never trust client-supplied totals or stock.
- Payment integrations remain disabled until provider and merchant credentials are approved.

## ADR-005: Quality gates
- API contract tests, domain parity tests, authorization tests, localization tests and browser E2E are required before each cutover.
- No production release without backup, staging verification, rollback plan and owner approval.
