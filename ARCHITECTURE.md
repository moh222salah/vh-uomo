# Architecture

## Shape of the system

One Next.js 16 application (App Router, React 19, TypeScript, Tailwind CSS 4) serving both the storefront and the administration panel, with a server-only data layer over Postgres. Every mutation runs as a server action, so there is no separate REST tier to keep in sync and no client-side pricing logic to trust.

```
Browser
  │  HTML (server components)         │  form post / server action
  ▼                                   ▼
Next.js server ───────────────────────────────────────────────
  app/**/page.tsx     read path: lib/catalog, lib/orders, ...
  app/actions.ts      write path: cart, auth, checkout, booking, admin
  lib/*.ts            domain rules (pure) + persistence (SQL)
  pg                  pooled connections, schema applied once per process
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

## Postgres, and why the first version was not

The first implementation used SQLite through `node:sqlite` so the repository ran with no service and no credentials. That does not survive a serverless deployment: the function filesystem is ephemeral, so every cold start would silently discard orders and accounts. The data layer is now `pg` against a hosted Postgres (Neon, provisioned through Vercel).

The migration touched only `lib/db.ts`, `lib/schema.ts` and the call sites: the four helpers became async, `?` placeholders are rewritten to `$n` by `toPostgres`, identity columns replace `AUTOINCREMENT`, `timestamptz` replaces text timestamps, and camelCase column aliases are quoted because Postgres folds unquoted names to lower case. Tests run the same schema and queries against PGlite, a real Postgres compiled to WebAssembly, so the dialect is exercised without a server.

## Known limits

- Rate limiting is in-process; multi-instance deployments need Redis.
- No background worker, so nothing retries a failed notification; there is no notification channel yet.
- The admin panel has no product creation form yet: the catalogue is seeded, and staff manage stock, publishing, orders and appointments. Product authoring is the next slice.
- `scripts/e2e.mjs` drives a real Chrome against a built server; it needs a Chrome binary path.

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
