# Changelog

All notable changes to this project. Newest first. Each entry says what changed and, where it
matters, what did **not** change.

## 2026-12-28 — FAQ, VH Prive and footer layout

- Questions sit in two columns across the page from tablet width.
- The VH Prive panel spans the page with the card beside the copy.
- Shorter footer: mark, links and contact in three columns. It shows the published address, hours and map when there are any.

## 2026-12-28 — Phone header and hero crop

- Below 1024px the header holds the menu, the mark, account and bag. The theme switch moved into the menu beside the language switch.
- On phones the hero picture is lifted so the suit sits under the header.

## 2026-12-28 — Home sections managed from the console

- `/admin/content` gains groom package, fabrics heading, three client reviews, visit details and three extra FAQs. Each stays hidden until published, and can be removed from the site again.
- A FAQ section answers booking, payment, delivery and returns from the values checkout and returns use.
- The map field accepts Google Maps https links only.

## 2026-12-28 — Home page order

- New order: hero, delivery/returns/payment strip, occasions and categories, featured pieces (8, was 12), suit rail, made-to-measure, VH Prive, showroom band.
- The atelier panel is merged into the made-to-measure stages; the services section is removed and its CMS keys (`svc.*`, `home.services.*`) are no longer listed. Published revisions stay in the database.
- The strip reads the free-delivery threshold and return window from the code that checkout and returns use.
- Not added, waiting for the maison's content: groom package, fabrics, client reviews, visit details, FAQ.

## 2026-12-28 — Quieter header

- Header icons are bare 17px glyphs inside the same 44px tap targets; the gold ring shows only on hover and focus.
- The language control reads "ع" / "EN" instead of a globe with a badge.
- The Admin link is separated from the icons by a hairline, and the outer glyphs line up with the page gutter.
- Unchanged: the centred mark, the navigation and the phone hero.

## 2026-12-28 — Suit rail autoplay, header icons, phone first screen

- Suit rail opens on the charcoal check suit and advances every 3 s. It waits while off screen, under the mouse, keyboard-focused, touched or in full view, and stays still under reduced motion.
- Header icons draw as 32px circles inside 44px tap targets; the mark stays on the centre line.
- Phone home hero fits the screen down to the "Book a fitting" button (checked at 360x640 to 390x844).
- Accessibility: rail images are marked decorative; the size guide button is 44px tall.

## 2026-12-14 — Site content management

- New `/admin/content`: edit homepage hero, collections heading, atelier and Privé copy in Arabic and English. Workflow is draft, review, approved, published; the storefront only changes on publish, every step is audit-logged, and any earlier revision can be restored as a new draft.
- New `publish` permission (manager, owner and the new Content reviewer role). Content editors can draft and send for review but cannot approve or publish; checked on the server for every step.
- Unedited keys keep their built-in text. Adds table `content_revisions` (additive). Not included: media uploads, scheduled publishing and e-mail notices (no storage, worker or mail provider is connected).
- Checks: `tsc` clean, 59 unit tests pass (10 new for the workflow and permissions), eslint 0 errors. `next build` could not run in this sandbox (Google Fonts blocked); CI runs it. Playwright not run.

## 2026-12-14 — CI green again

- Home page line heights meet the 1.35 / 1.55 floors (set as theme tokens).
- Above-the-fold copy no longer waits for JavaScript to appear, and the page transition no longer fades from transparent (both delayed LCP).
- Form fields are at least 44px tall.
- Below-the-fold studio image is lazy (it was preloaded), Arabic fonts are not preloaded, and the mobile hero image is re-compressed.
- Checks: full Playwright suite 62/62 against a local Postgres 16 (local build used fallback fonts).

## 2026-12-14 — Command centre

- Staff roles with server-side permissions on every admin page and action; owner-only team page (create, change role, disable).
- New: clients list and client file (set Privé tier), Privé request review, dashboard with period filter, revenue chart, status breakdown, best sellers and work queues.
- Existing staff keep their access (all areas except team). Adds nullable `users.staff_role` and `users.disabled_at`.

## 2026-12-14 — Client portal

- /account now has overview, orders with a real status timeline, appointments, returns, membership, activity and profile/security (edit details, change password, sign out other devices).

## 2026-12-14 — Customer data protection

- The order confirmation page now opens only for the browser that placed the order, the owning account or staff.
- The account page lists orders and appointments by account ownership, not by an unverified e-mail address. Guest orders are added with order number + phone.
- Sign-in no longer follows off-site `next` addresses; the orders CSV neutralises spreadsheet formulas.
- Adds one nullable column (`orders.access_hash`). No existing row is modified.

## 2026-12-13 — House logo and maison imagery

- **Logo.** The supplied logo is traced to SVG (`public/brand/`) and used in the header, the footer, the
  favicon, the Apple and PWA icons (new `manifest.webmanifest`), the social preview and the Organization
  structured data.
- **Home page.** The drawn rail-of-suits backdrop is replaced by a CSS-only crossfade of three maison
  renders (stops under reduced motion). New "the house, imagined" gallery and a closing band over a render.
  Every render is labelled as an artist impression.
- **English is now the default language.** The bare root redirects to `/en` unless the visitor chose Arabic; unmapped pages default to English; `x-default` hreflang points at English. Arabic addresses (`/المجموعات`) and the language switch are unchanged. E2E: the journey pins the Arabic cookie, and a new gate test covers the root redirect (not run here).
- Removed `BoutiqueBackdrop` and its CSS. Catalogue, checkout, accounts, booking and admin are untouched.
- Checks: `tsc`, `eslint` (0 errors), 53 unit tests pass, production build passes and the home page was
  screenshotted at 1440 and 390 wide against a local Postgres. The Google Fonts fetch is blocked in this
  sandbox, so that build used a temporary font fallback that is not committed. Playwright suites were not run.

## 2026-12-12 — DevOps, CI and the repository's front door (gate G5, items 11 and 12)

- **CI now runs the whole pipeline.** `.github/workflows/ci.yml` has three jobs: `lint`, `verify`
  (typecheck, the 43 unit and database tests, production build) and `e2e` (a Postgres 16 service, the
  production build, a real server on port 3010, and the whole Playwright suite: the journey, the
  atelier booking, the rate-limit check, the throttled performance budget and the visual pass at four
  widths). Both jobs run on every pull request and on `main`, with a concurrency group so a new push
  cancels the older run, and the job keeps its screenshots and measured numbers as artifacts. Nothing
  in the workflow deploys.
- **Lint exists as a step and as a script.** Added `eslint` with `eslint-config-next` and a flat
  `eslint.config.mjs`; `npm run lint` is part of CI. The suite is clean apart from two errors in
  `src/components/Reveal.tsx` (rule `react-hooks/set-state-in-effect`) and three `no-img-element`
  warnings, which are listed for the lane that owns components rather than silenced here.
- **The image is the real production shape.** `Dockerfile` now builds the standalone bundle
  (`output: 'standalone'`) instead of copying the whole `node_modules` tree, runs as a non-root user,
  and carries a healthcheck that does not touch the database. `docker-compose.yml` gained a Postgres
  healthcheck, waits for it, and refuses to start without `SEED_OWNER_PASSWORD` so a stack cannot come
  up with an owner account nobody chose a password for.
- **`.env.example` matches the code.** Every variable the application actually reads is listed, no
  variable it does not read is, and no real value appears. `SESSION_SECRET` was removed: nothing in the
  code reads it, because sessions are random tokens whose hash is stored in the database.
- **The seed no longer carries a password.** `src/lib/seed.ts` had `ChangeMe!2026` as the owner
  default and hardcoded passwords for the two demo accounts, and it read the owner password with a
  fallback that would have created an owner with an empty password. Now: the owner account is created
  only from `SEED_OWNER_PASSWORD`, a production process refuses to seed a fresh database without it,
  the demo accounts exist only when `SEED_STAFF_PASSWORD` and `SEED_CLIENT_PASSWORD` are set, every
  seeded password must pass the registration strength rule, and every insert is `ON CONFLICT DO
  NOTHING` so an existing account is never touched. `scripts/e2e.mjs` and `scripts/live-check.mjs` lost
  their hardcoded fallback credentials too.
- **`docs/BACKUP.md` added**: what to dump, how to verify a dump, retention, restore, and a restore
  drill. The database is the only state; there are no uploads.
- **README rebuilt as a showcase**: an animated SVG banner (`docs/assets/readme-banner.svg`), a badge
  row, and two honest tables — what works, and what is not built — with the state of each item named.
  The demo-account password table is gone: no credential appears in the README.
- **`ARCHITECTURE.md` corrected to the code it describes**: the SQLite leftovers (`data/vh.db`,
  `BEGIN IMMEDIATE`) are gone, the fourteen tables are listed, the Arabic URL rewriting in
  `src/middleware.ts` is documented, the unwired Laravel scaffold has a section explaining why it is
  kept, and the repository layout is mapped to the protocol's `apps/docs/infra/ops` intent.
- **`SECURITY.md` re-checked line by line** against the source, with the gaps stated instead of
  implied: no Content-Security-Policy yet, and the seed still carries fixed passwords for two demo
  accounts.
- No application code, styles, content or test file was changed by this entry.

## 2026-12-11 — PostgreSQL transport security
- Enforced certificate-validated TLS for remote PostgreSQL connections; local loopback connections remain unencrypted for development and CI.
- Removed the previous permissive TLS certificate setting that could accept an untrusted database endpoint.
- The CI workflow runs on `main` and its runs are green in the Actions tab. No database schema, records, secrets or production deployment were changed.

## 2026-12-11 — Technical discovery and API contract foundation
- Added a repository-level technical baseline audit and phased Laravel extraction decisions.
- Added the initial OpenAPI 3.1 contract for catalogue, cart, checkout, orders, atelier and membership.
- No storefront source, database schema or production data was changed; API implementation and cutover remain pending.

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

## 2026-12-12 — OpenAPI implementation parity
- Replaced planned-only API paths with the exact Laravel v1 routes that currently exist: health, locale metadata and the rate-limited public intake endpoint.
- Documented the accepted request types, field constraints, response envelope and HTTP validation/rate-limit responses.
- Explicitly marked Next.js as the current operational system of record until Laravel domain modules and authorization parity are implemented and verified.
- Documentation only; no application runtime or production data was changed.

## 2026-12-12 — Laravel system endpoint tests
- Added feature coverage for the implemented health and locale metadata endpoints.
- Verifies Arabic RTL negotiation and safe English LTR fallback for unsupported locales.
- Tests are isolated from persistence and do not alter any production data.

## 2026-12-12 — Safe demo seeding defaults
- Demo data is now seeded only when `SEED_DEMO=true` is explicitly configured.
- Production processes additionally require `ALLOW_PRODUCTION_DEMO_SEED=true`; without both flags, the application will not insert demo customers, products, equipment, orders or accounts into a production database.
- The VH Uomo disposable Playwright database explicitly opts in through its CI-only environment; production deployment settings are not changed by this commit.
- Existing database records are not deleted or modified.

## 2026-12-12 — Bilingual product authoring
- Added a staff-only product creation workflow with bilingual names, summaries and stories, collection/fabric validation, price, made-to-measure flag and initial size variants.
- Product creation and all initial variants are inserted transactionally; a new product remains unpublished until staff review and explicit publishing.
- SKU values are generated from the product slug, size and colour; audit history records the authenticated staff actor.
- Added tests for successful product creation, variant creation and invalid bilingual content.
- Product image upload and multi-colour authoring remain unbuilt; no product was added to production data.

## 2026-12-12 — Atomic inventory sheet updates
- Stock-sheet submissions now validate every row before writing any row.
- Updates execute in one database transaction with row locks, and each stock-change audit entry commits atomically with its inventory update.
- Duplicate conflicting values for the same variant are rejected before the transaction starts.
- Added tests for all-or-nothing validation, row locks and audit writes.
- No production stock values were changed.

## 2026-12-12 — Fabric catalogue management
- Added staff-only bilingual fabric authoring with supplier/mill, composition, weight (GSM), season and bilingual care notes.
- Fabric records are inserted transactionally with slug uniqueness checks and authenticated audit attribution.
- Added `/الإدارة/الخامات` to the console navigation; the product authoring form can now link a product to a newly managed fabric.
- Added tests for successful fabric creation and weight validation.
- No live fabric records were created or changed.

## 2026-12-12 — Local Compose seed opt-in
- Docker Compose now requires an explicit `ALLOW_PRODUCTION_DEMO_SEED=true` value for its disposable local database; it no longer enables the production seed override silently.
- Local seed owner passwords must be supplied by the operator and are not stored in source control. Staff/client demo accounts remain optional.
- Production deployments must not set the local Compose override.


## 2026-12-14 — Admin search, reports and CSV exports
- Added `/admin/search`: one search across orders, clients, products and returns, limited to what the staff role may see; a search box now sits in the admin sidebar.
- Added `/admin/reports` with row counts from the database and permission-gated CSV exports for orders, clients, returns, appointments and stock (`/admin/export/[kind]`); each export is written to the audit log and formula-like cells are neutralised.
- Added tests that run every report query against the real schema.
- No data, pricing or schema was changed.

## 2026-12-15 — More homepage copy editable from the admin
- The occasions and house-service sections (titles, names, descriptions) and the rail caption can now be edited in `/admin/content` with the existing draft, review, publish and restore workflow.
- Built-in text remains the fallback until a revision is published; no data or schema change.

## 2026-12-15 — Two-step verification and session control for staff
- Staff and owner accounts can turn on TOTP two-step verification at `/admin/security` with any authenticator app; no external service is needed.
- With it on, a correct password only opens a five-minute challenge (five attempts); no session exists until a valid code or one-time recovery code is given. Codes cannot be replayed within their step, and eight recovery codes are shown once at setup.
- Turning it off requires the password and a current code; enabling and disabling are audit-logged.
- Added "end other sessions" for the signed-in account.
- Additive schema only (`users` TOTP columns, `mfa_challenges`). Accounts without it sign in exactly as before.
- The TOTP secret is stored in the database unencrypted; protect database access accordingly.
- Tests cover the RFC 6238 vector, drift, replay, recovery codes, lockout and redirect safety.

## 2026-12-15 — Page SEO editable from the admin
- Title and description (Arabic and English) for the homepage, collections, atelier and VH Prive pages can be edited in `/admin/content` under "SEO", with the existing draft, review, publish and restore workflow. Built-in copy is used until a revision is published.
- Fixed three `console-actions` tests that failed because the action now reads the locale cookie; they mock the locale.
