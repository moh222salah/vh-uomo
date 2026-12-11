# Changelog

## Unreleased — G4 hardening and G5 polish

### Changed
- The hero headline is now original and chosen from three recorded alternatives (DECISIONS D-01).
- Arabic is the default language of every public page; English is served through the switch or `?lang=en` (D-02).
- Arabic headings and body text have a line-height floor of 1.4 / 1.75, which fixes the jammed
  Arabic headline lines on a phone (D-05).
- Rate limits now also cover registration, checkout, membership requests and the confirmation-page
  number lookup, not only sign-in, booking and returns (D-07).
- Every public page declares `canonical` and `hreflang` for both languages (D-03).

### Removed
- `Atelier since 2014` and the count-up that drew it: no source for a founding year.
- The street number in `12 Abdel Khalek Tharwat`, in the hero, the footer and the atelier copy.
- `Winter 2026` from the hero eyebrow and the ticker (no dates in the build).

### Added
- `e2e/` Playwright suite: the full journey against a real database, the visual and line-height
  checks at 360/390/768/1440, and the throttled performance budget (D-08).
- `DECISIONS.md`, `CONTENT_NEEDS.md`, `ASSETS.md`.
- A Playwright job in CI with a Postgres service.

## 2026-12-11 — PostgreSQL transport security
- Enforced certificate-validated TLS for remote PostgreSQL connections; local loopback connections remain unencrypted for development and CI.
- Removed the previous permissive TLS certificate setting that could accept an untrusted database endpoint.
- GitHub Actions verification was triggered for the updated source; final status is pending. No database schema, records, secrets or production deployment were changed.

## 2026-12-11 — Technical discovery and API contract foundation
- Added a repository-level technical baseline audit and phased Laravel extraction decisions.
- Added the initial OpenAPI 3.1 contract for catalogue, cart, checkout, orders, atelier and membership.
- No storefront source, database schema or production data was changed; API implementation and cutover remain pending.

All notable project changes are documented here. This file is maintained chronologically; newest entries go first.

## 2026-12-11 — Project foundation documentation
- Added a repository-specific `CLAUDE.md` with execution principles, domain constraints, quality gates and delivery instructions.
- Added `docs/PROJECT_BLUEPRINT.md` as the initial project scope and acceptance-criteria scaffold.
- No application source code, database records, production configuration or deployment target was changed by this documentation commit.
- Competitor research, complete technical audit and production verification remain separate work items unless supported by later evidence.

## 2026-12-11 — Laravel API foundation
- Added an isolated Laravel 13 / PHP 8.3 backend scaffold with PostgreSQL configuration and versioned REST system endpoints.
- Added Arabic/English locale metadata endpoint and PHPUnit feature tests.
- Added backend-specific GitHub Actions CI and runtime directory placeholders.
- Existing Next.js application remains unchanged and authoritative; no database writes, migrations, secrets, or production deployment were performed.
- Domain-specific API operations and frontend cutover remain pending implementation and parity verification.

## 2026-12-11 — Localization and API contract alignment
- Added a dedicated optimized Arabic typeface to the existing locale-aware storefront, retaining its existing English/Arabic content dictionaries and direction handling.
- Updated the OpenAPI document to include the implemented health and locale metadata endpoints.
- No production deployment or live database migration was performed.

## 2026-12-11 — Atelier booking concurrency and lifecycle integrity
- Serialized booking attempts per date/time slot inside a PostgreSQL transaction, preventing concurrent requests from exceeding the configured slot capacity.
- Added idempotent per-slot lock records to the application schema; existing appointment records remain untouched.
- Enforced the appointment lifecycle (requested → confirmed/cancelled; confirmed → completed/cancelled) under a row lock and made the audit write atomic with the status change.
- Added database-backed coverage for appointment capacity and valid/invalid status transitions.
- No production migration, live data change, or deployment was performed.

## 2026-12-11 — Order cancellation and inventory integrity
- Moved order lookup, transition validation, status update, stock restoration and audit logging into one row-locked transaction.
- Prevented concurrent/repeated cancellation attempts from restoring the same inventory more than once.
- Added database-backed coverage for cancellation inventory restoration and rejected duplicate cancellation.
- No production data or deployment was changed.

