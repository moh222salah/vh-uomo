# VH Uomo — Technical Baseline & Execution Audit

**Audit date:** 2026-12-11 · **Branch:** main · **Baseline commit:** d0e4edb2976c7f3906c075c2a745322d71e21402

## Verified repository facts
- Next.js 16.5.1, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, PostgreSQL via `pg`.
- App Router storefront includes collections, product details, cart, checkout, order confirmation, returns, account registration/login, atelier appointments, VH Privé, and staff/admin console.
- Domain modules cover catalogue, cart, orders, appointments, membership, pricing, money, authentication, validation, rate limiting and audit.
- PostgreSQL schema is currently applied idempotently by application startup; the README records 31 tests passing at its documented baseline.
- Existing Arabic/English locale cookie and direction handling are present. The documented README says Arabic/English and RTL/LTR work; verify every route, component, metadata string and persisted content rather than assuming complete coverage.
- README explicitly says card payments and transactional email are not wired. Do not advertise them as available.

## Critical baseline risks
- Demo accounts/passwords are documented in README/seed; must be disabled or rotated before any public production exposure.
- Existing schema bootstrap is not a numbered migration system. Do not introduce a second schema authority or alter live data during API extraction.
- Next.js server actions currently own business operations. They must remain the source of truth until each operation has a tested Laravel equivalent and a controlled cutover.

## First implementation targets
1. Preserve storefront and checkout behavior while introducing Laravel API boundaries.
2. Establish OpenAPI contracts for catalogue, cart, checkout, orders, atelier, membership and admin.
3. Add Arabic typography and locale-complete content review; verify SEO metadata per locale.
4. Introduce migration-backed Laravel persistence and parity tests before routing production writes to Laravel.
5. Add payment/email only after provider, merchant account, credentials and business policies are approved.

## Market/design research — initial benchmark set
- Huntsman Savile Row: https://www.huntsmansavilerow.com/ — heritage-led editorial tailoring, focused category entry points and made-to-measure storytelling.
- Harrods Tailoring: https://www.harrods.com/en-ch/services/tailoring — explains service choices and the tailoring process; useful model for clear appointment/consultation conversion.
- Research is an initial reference set, not a completed competitor ranking. Inspect Dubai/GCC and Egypt competitors and verify brand-specific opportunities before final art direction.

## Evidence boundaries
This audit is based on the current repository tree, package manifest and README. It is not a live production audit, security penetration test, database backup, or deployment verification.

## Execution update — 2026-12-12

**Current main:** `47e7640440e1957081fd434f1e9212e33c7419e8`

### Implemented since the baseline
- Row-locked, transactional order cancellation with one-time inventory restoration and an audit event.
- Per-slot reservation locks and enforced appointment state transitions.
- Staff-only bilingual product authoring with collection/fabric validation, initial size variants, generated SKUs and unpublished-by-default creation.
- Staff-only bilingual fabric register with supplier, composition, GSM, season and care notes.
- Atomic stock-sheet validation and updates with row locks and transactional audit writes.
- Production demo seeding now requires explicit opt-in; production additionally requires `ALLOW_PRODUCTION_DEMO_SEED=true`.
- Arabic route mapping for the fabric console and tests for product, fabric, stock and seed safety.

### Verification
- CI on parent code commit `0a2539e`: lint, typecheck, 52 tests and production build passed. Real-Postgres Playwright journey was still running when this audit was updated: https://github.com/moh222salah/vh-uomo/actions/runs/48905569223
- CI for the current README-only main commit is queued: https://github.com/moh222salah/vh-uomo/actions/runs/48905857199
- Laravel health/meta feature tests passed on the API test commit: https://github.com/moh222salah/vh-uomo/actions/runs/48904330851

### Remaining / blocked
- Product image/media upload and multi-colour authoring are not built.
- Card payments and transactional email require provider selection, merchant credentials and approved policies.
- Redis-backed rate limiting is required for multi-instance deployment.
- Laravel remains an isolated intake/system scaffold; Next.js server actions remain the operational source of truth until domain parity and controlled cutover are proven.
- Custom domain, real product photography and client acceptance remain outside repository control.

No production migration, production data mutation or deployment was performed. The README test count is 52 across 11 files.
