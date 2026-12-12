# Architecture

What the code does today, written from the code. Where a part is not built, it says so.

## Shape of the system

One Next.js 16 application (App Router, React 19, TypeScript, Tailwind CSS 4) serving both the
storefront and the staff console, with a server-only data layer over Postgres. Every mutation runs
as a server action, so there is no separate REST tier to keep in sync and no client-side pricing
logic to trust.

```
Browser
  │  HTML (server components)          │  form post / server action
  ▼                                    ▼
Next.js server ──────────────────────────────────────────────────────────────
  src/middleware.ts   Arabic public URLs rewritten onto the internal routes
  app/**/page.tsx     read path: lib/catalog, lib/orders, lib/appointments, ...
  app/actions.ts      write path: cart, auth, checkout, booking, returns, admin
  app/console/**      staff console, guarded by requireStaff()
  app/admin/**        owner surfaces: appointments, audit, export, password
  lib/*.ts            domain rules (pure) + persistence (SQL)
  pg                  pooled connections; schema applied once per process
                      ▼
                    Postgres (Neon in production, a service container in CI, compose locally)
                      users, sessions, collections, fabrics, products, variants,
                      cart_items, orders, order_items, appointments,
                      appointment_slot_locks, prive_requests, return_requests, audit_log
```

## Layers and why they are split

- **Pure domain** (`pricing.ts`, `membership.ts`, `validation.ts`, `money.ts`, the slot rules in
  `appointments.ts`): no I/O, fully unit-tested. The rules that decide money are testable without a
  database.
- **Persistence** (`db.ts`, `catalog.ts`, `cart.ts`, `orders.ts`, `appointments.ts`, `returns.ts`,
  `provenance.ts`): SQL only. `db.ts` exposes `query`, `queryOne`, `run`, `transaction` and `audit`,
  so no page builds SQL by hand. It also carries `setTestRunner`, which points the data layer at an
  in-process PGlite database so the unit suite exercises the real dialect.
- **Server actions** (`app/actions.ts`, `app/console/actions.ts`): validate, then domain, then
  `revalidatePath`, then `redirect`. Forms that need inline errors use `useActionState`; simple
  mutations post and redirect.
- **Presentation** (`app/**/page.tsx`, `components/**`): server components read through the
  persistence layer; only the variant picker, checkout, auth, booking, returns and Privé forms are
  client components.
- **Routing layer** (`src/middleware.ts`): the public URLs are Arabic. A request to
  `/المجموعات` is rewritten onto `/collections`, so the address bar, shared links and search results
  stay Arabic while the route folders keep readable English names. English requests are redirected
  to the Arabic URL, and a small alias table sends console and admin sign-in guesses to the real
  sign-in page instead of a 404.

## Data model

| Table | Holds |
| --- | --- |
| `users` | Accounts with role (`customer`, `staff`, `owner`) and membership tier |
| `sessions` | SHA-256 of the session token, never the token |
| `collections`, `fabrics`, `products` | Catalogue and its editorial groupings |
| `variants` | Size × colour × stock × SKU, the unit stock is held against |
| `cart_items` | Keyed by an opaque cart cookie so guests can shop |
| `orders`, `order_items` | Order header and lines with a price snapshot per line |
| `appointments` | Atelier bookings with their lifecycle |
| `appointment_slot_locks` | One row per slot, locked inside the booking transaction |
| `prive_requests` | Membership applications and their decision |
| `return_requests` | Returns and exchanges with their status trail |
| `audit_log` | Actor, action, entity and detail for every staff and system change |

Money is integer piastres everywhere; no floats touch a total. Order lines copy the name, size,
colour and unit price at purchase time so a later catalogue edit cannot rewrite history.

## Transactions and concurrency

Order placement runs inside a transaction (`BEGIN`, `COMMIT`, rollback on any error): re-read the
cart, re-check stock, compute totals, insert the order and its lines, decrement stock, clear the
cart, write the audit entry. A partial order cannot exist and stock cannot leak. Status changes and
cancellations take `SELECT ... FOR UPDATE` on the order row first, so two concurrent requests cannot
both restore the same inventory. Booking takes the same lock on the slot row
(`appointment_slot_locks`) before counting capacity, which is what stops a third client from taking a
slot that holds two.

Inside a transaction, helpers share the transaction's client through `AsyncLocalStorage`, so a
function called from a transaction cannot accidentally borrow a second connection.

## Internationalisation

`lib/strings.ts` holds the bilingual dictionary and is safe in client components. `lib/i18n.ts` adds
the server-only locale reader (a cookie, `vh_locale`). The root layout sets `lang` and `dir`, so the
same markup flips to RTL without a second stylesheet. `lib/site.ts` resolves the absolute origin from
`SITE_URL`, then `VERCEL_PROJECT_PRODUCTION_URL`, and builds the canonical and `hreflang` alternates
each page needs.

## The Laravel scaffold in `backend/`

`backend/` is an isolated Laravel 13 / PHP 8.3 scaffold with PostgreSQL configuration, versioned
system endpoints (health, locale metadata), PHPUnit tests, an OpenAPI contract in `openapi/`, and its
own CI workflow. It is **not wired to the runtime**: the Next.js application never calls it, and no
feature depends on it.

It is kept, not deleted, for one reason: the protocol's stack reference is Laravel for heavy domain
logic (queues, integrations, complex state machines). When this project grows that, the scaffold is
the documented starting point. Until then it is a path that is documented rather than a stack left
dead in the repository, which the protocol forbids. If the direction is dropped, the whole folder and
its workflow go with it.

## Repository layout

The reference layout in the protocol is `apps/`, `docs/`, `infra/`, `ops/`. This repository is one
application, so it maps onto that intent rather than the folder names:

| Protocol intent | Here |
| --- | --- |
| `apps/` | `src/` (the application) and `backend/` (the unwired scaffold) |
| `docs/` | `docs/` plus the root documents: `ARCHITECTURE`, `SECURITY`, `CHANGELOG`, `DECISIONS`, `CONTENT_NEEDS`, `ASSETS` |
| `infra/` | `Dockerfile`, `docker-compose.yml`, `.env.example`, `.dockerignore` |
| `ops/` | `.github/workflows/`, `scripts/`, `docs/BACKUP.md` |

Renaming the tree to four top-level folders would move every import path and touch every lane for no
behavioural gain, so the mapping above is the decision, recorded in `DECISIONS.md`.

## Build, test and delivery

| Concern | How |
| --- | --- |
| Local run | `npm run dev` against any Postgres |
| Unit and database tests | `npm test` (vitest on PGlite: 43 tests) |
| Lint and types | `npm run lint` (eslint, `next/core-web-vitals`), `npm run typecheck` |
| Production build | `npm run build`; no database is needed at build time, every page is dynamic |
| End-to-end | `npm run test:e2e` (Playwright) against a built server and a seeded Postgres |
| Container | `Dockerfile` builds the standalone server bundle on `node:22-alpine`; `docker-compose.yml` pairs it with Postgres 16 |
| CI | `.github/workflows/ci.yml`: a `verify` job (lint, typecheck, tests, build) and an `e2e` job (Postgres service, build, server, journey). Nothing deploys from CI. |
| Deployment | Vercel from `main`; any Node host from the same image. Gated, at most three per project. |
| Backup | `docs/BACKUP.md` |

## Known limits

- Rate limiting is in-process; a multi-instance deployment needs Redis or another shared store.
- No background worker and no email provider, so nothing retries or sends a notification; the audit
  log is the record of what happened.
- The console manages stock, publishing, orders, appointments and returns, but cannot create a
  product; the catalogue is seeded.
- No card payment integration; checkout is cash on delivery, bank transfer or atelier payment.
- `scripts/e2e.mjs` and `scripts/live-check.mjs` are the older single-file browser checks, kept as
  `npm run e2e:legacy` and for a live smoke test. Playwright is the suite that counts.
- No content security policy yet; the headers in `next.config.ts` cover the other hardening.

## Local build environment

Two failures in a fresh Linux build box are environmental, not repository defects, and cost
time if they are read as code bugs:

- `next build` (Turbopack) can die immediately with `Bus error` / `SIGBUS`. `next build --webpack`
  compiles the same tree cleanly. CI should pin the builder it expects instead of assuming
  Turbopack.
- A fresh `npm ci` can leave platform binaries truncated (`@next/swc-linux-x64-gnu`,
  `@tailwindcss/oxide`, `lightningcss`) and skip `vite`, which makes `next build`, PostCSS and
  `vitest` fail with confusing errors. `npm cache clean --force` followed by a reinstall of the
  affected packages restores them; check `find node_modules -name '*.node' -printf '%s %p\n'`
  when a native module misbehaves.
