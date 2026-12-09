# Architecture

## Shape of the system

One Next.js 16 application (App Router, React 19, TypeScript, Tailwind CSS 4) serving both the storefront and the administration panel, with a server-only data layer over SQLite. Every mutation runs as a server action, so there is no separate REST tier to keep in sync and no client-side pricing logic to trust.

```
Browser
  │  HTML (server components)         │  form post / server action
  ▼                                   ▼
Next.js server ───────────────────────────────────────────────
  app/**/page.tsx     read path: lib/catalog, lib/orders, ...
  app/actions.ts      write path: cart, auth, checkout, booking, admin
  lib/*.ts            domain rules (pure) + persistence (SQL)
  node:sqlite         one process-wide handle, WAL, foreign keys on
  data/vh.db          orders, clients, catalogue, appointments, audit
```

## Layers and why they are split

- **Pure domain** (`pricing.ts`, `membership.ts`, `validation.ts`, `appointments.ts` slot rules): no I/O, fully unit-tested. The rules that decide money are testable without a database.
- **Persistence** (`db.ts`, `catalog.ts`, `cart.ts`, `orders.ts`, `appointments.ts`): SQL only. `db.ts` exposes `query`, `queryOne`, `run`, `transaction` and `audit`, so no page ever builds SQL by hand.
- **Server actions** (`app/actions.ts`): validation, then domain, then `revalidatePath`, then `redirect`. Forms that need inline errors use `useActionState`; simple mutations post and redirect.
- **Presentation** (pages and components): server components read through the persistence layer; only the variant picker, checkout, auth, booking and Prive forms are client components.

## Data model

`users` (role: customer / staff / owner, membership tier), `sessions` (SHA-256 of the cookie token, never the token), `collections`, `fabrics`, `products`, `variants` (size × colour × stock × SKU), `cart_items` (keyed by an opaque cart cookie so guests can shop), `orders`, `order_items` (price snapshot per line), `appointments`, `prive_requests`, `audit_log`.

Money is integer piastres everywhere; no floats touch a total. Order lines copy the name, size, colour and unit price at purchase time so a later catalogue edit cannot rewrite history.

## Transactions and concurrency

Order placement runs inside `BEGIN IMMEDIATE`: re-read the cart, re-check stock, compute totals, insert the order and its lines, decrement stock, clear the cart, write the audit entry, commit. Any failure rolls the whole thing back, so a partial order cannot exist and stock cannot leak. Cancelling an order returns stock in the same transaction that changes the status.

## Internationalisation

`lib/strings.ts` holds the bilingual dictionary and is safe in client components. `lib/i18n.ts` adds the server-only locale reader (a cookie, `vh_locale`). The root layout sets `lang` and `dir`, so the same markup flips to RTL without a second stylesheet.

## Why SQLite, and how to move to PostgreSQL

The roadmap names PostgreSQL. SQLite through `node:sqlite` was chosen for this first implementation because it needs no service, no native build and no credentials, which means the repository runs for anyone who clones it and the tests run in memory. Everything that would change under PostgreSQL is confined to `lib/db.ts` (connection, pragmas, parameter binding) plus the SQL dialects in the repository modules. The path to Postgres is: swap `db.ts` for `pg` with the same four helpers, translate `INTEGER PRIMARY KEY AUTOINCREMENT` to `GENERATED ALWAYS AS IDENTITY`, keep piastres as `bigint`, and add Redis for rate limiting when the app runs on more than one instance (today the limiter is per-process).

## Known limits

- Rate limiting is in-process; multi-instance deployments need Redis.
- No background worker, so nothing retries a failed notification; there is no notification channel yet.
- The admin panel has no product creation form yet: the catalogue is seeded, and staff manage stock, publishing, orders and appointments. Product authoring is the next slice.
- `scripts/e2e.mjs` drives a real Chrome against a built server; it needs a Chrome binary path.
