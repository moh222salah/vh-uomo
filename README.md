<img src="docs/assets/readme-banner.svg" alt="VH Uomo — ready-to-wear, made to measure, Privé" width="1200">

# VH Uomo

[![CI](https://github.com/moh222salah/vh-uomo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/moh222salah/vh-uomo/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000)
![React](https://img.shields.io/badge/React-19.3.1-000000)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Node](https://img.shields.io/badge/Node-22-339933)
![Licence](https://img.shields.io/badge/licence-proprietary-8a8a8a)

A running luxury menswear platform for **VH Uomo**, a Cairo maison: ready-to-wear storefront,
made-to-measure atelier bookings, the VH Privé membership, client accounts and a staff console.
Arabic and English, RTL and LTR, one codebase, one database.

Project **01 of 12** in the NDS Digital roadmap, closed against the delivery protocol's gates
G0–G5. Every claim below is one of four states: **VERIFIED** (observed or tested), **IMPLEMENTED**
(built, verification pending), **BLOCKED** (waits on an outside party), **NOT BUILT**.

The CI badge above renders for anyone signed in with access to this private repository; the
[Actions tab](https://github.com/moh222salah/vh-uomo/actions/workflows/ci.yml) holds the run history.

---

## What works

A running application with a real database, not a mock-up.

| Area | State | Notes |
| --- | --- | --- |
| Catalogue: collections, fabrics, sizes, colours, per-variant stock | VERIFIED | Postgres-backed, seeded catalogue |
| Cart: quantity rules, stock validation, server-side pricing | VERIFIED | unit-tested |
| Checkout: address, governorate delivery bands, VAT, COD fee, Privé discount | VERIFIED | totals computed on the server |
| Order creation in one transaction with stock decrement, order number, audit entry | VERIFIED | row-locked, tested |
| Client accounts: register, sign in, sessions, order history, appointments | VERIFIED | scrypt, HttpOnly cookie |
| Atelier booking: 21-day calendar, 45-minute slots, two clients per slot, Friday closed, 24-hour lead time | VERIFIED | slot capacity enforced in the database |
| VH Privé: tiers, thresholds, discount, membership requests | VERIFIED | unit-tested |
| Staff console at `/الإدارة`: dashboard, orders with a status machine, stock, bilingual products and fabrics, appointments, returns, audit log, CSV export | VERIFIED | every route guarded on the server |
| Returns and exchanges: request by order number and phone, staff decision, status trail | VERIFIED | rate-limited |
| Arabic / English with RTL, Arabic public URLs | VERIFIED | rewritten in `src/middleware.ts` |
| WhatsApp order confirmation through `wa.me` deep links (no WhatsApp API) | VERIFIED | number from `NEXT_PUBLIC_WHATSAPP_NUMBER` |
| SEO: metadata, Product JSON-LD, hreflang, sitemap, robots, OG images | VERIFIED | absolute URLs from `SITE_URL` |
| Unit and database tests | VERIFIED | 52 tests in 11 files, `npm test` |
| Typecheck and production build | VERIFIED | `npm run typecheck`, `npm run build` |
| Continuous integration: lint, typecheck, tests, build, Playwright journey on a real Postgres | IMPLEMENTED | `.github/workflows/ci.yml`; see CI below |
| Live deployment | VERIFIED | https://vh-uomo.vercel.app answers 200 |

## Not built, and not claimed

| Item | State | Why it is not here |
| --- | --- | --- |
| Card payments | NOT BUILT | Needs a provider decision (Paymob, Fawry, Stripe) and merchant keys. Checkout offers cash on delivery, bank transfer and atelier payment. The `payment_method` column and the order lifecycle are already shaped for it. |
| Transactional email | NOT BUILT | No SMTP or provider is configured, so confirmations are shown on screen and recorded in the audit log, not sent. |
| Redis rate limiting | NOT BUILT | The limiter is in-process; a multi-instance deployment needs a shared store. |
| Product authoring in the console | IMPLEMENTED | Staff can create bilingual products and fabric records, select a collection/fabric, set price and made-to-measure, and create initial size variants. Product image upload and multi-colour authoring remain open. |
| Laravel API (`backend/`) | NOT WIRED | An isolated scaffold with its own CI and PHPUnit tests, kept as a documented alternative path for heavy domain logic. The Next.js application is the only runtime; nothing imports it. See `ARCHITECTURE.md`. |
| Real product photography | BLOCKED | Waits on the maison's own images. The current photographs are licensed stock, labelled as such below, and illustrate the category rather than the stock. |
| Custom domain | BLOCKED | The owner's decision; the app runs on the Vercel hostname. |
| Client acceptance | BLOCKED | The maison has not signed off the visual direction. |

---

## Quick start

Requirements: **Node.js 22.5 or newer** (see `engines` in `package.json`) and a Postgres database.
Locally that can be a container or a free Neon/Supabase instance; on Vercel the Neon integration
supplies `DATABASE_URL`.

```bash
npm ci
cp .env.example .env      # set DATABASE_URL and SEED_OWNER_PASSWORD at minimum
npm run dev               # http://localhost:3000
```

Point `DATABASE_URL` at an empty database. The first request applies the schema. Demo records are opt-in with
`SEED_DEMO=true`; production additionally requires `ALLOW_PRODUCTION_DEMO_SEED=true`. Data persists because it
lives in Postgres, not in the function filesystem.

```bash
npm run typecheck         # tsc --noEmit
npm run lint              # eslint, next/core-web-vitals
npm test                  # vitest: 52 unit and database tests on PGlite
npm run build && npm start  # production build
npm run test:e2e          # Playwright journey; needs the app running on E2E_PORT with a seeded database
```

### With Docker

The image is the same one that ships to a Node host: a standalone Next.js server on `node:22-alpine`,
with a Postgres service beside it.

```bash
cp .env.example .env      # set SEED_OWNER_PASSWORD and NEXT_PUBLIC_WHATSAPP_NUMBER
# Set ALLOW_PRODUCTION_DEMO_SEED=true only for this disposable local Compose database
docker compose up --build # http://localhost:3000
```

`docker-compose.yml` refuses to start without `SEED_OWNER_PASSWORD`, so a stack can never come up with
an owner account nobody chose a password for. Data lives in the `vh-data` volume; `docs/BACKUP.md`
covers dumping and restoring it.

---

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on `main`, and never deploys anything.

| Job | What it proves |
| --- | --- |
| `lint` | `npm ci` and `eslint` with `next/core-web-vitals` |
| `verify` | Typecheck, the 43 unit and database tests, and a production build |
| `e2e` | The real journey against a real Postgres service: piece → size and colour → cart → checkout → order → the owner confirming it in the console, an atelier booking, the sign-in rate limit, the throttled performance budget and the visual pass at 360, 390, 768 and 1440 |

The three jobs are separate so a failure names itself: a lint error never hides a test result. The
`e2e` job keeps its screenshots and its measured performance numbers as a run artifact.

The `e2e` job starts the production build on port 3010, seeds a throwaway database through the
service container, and drives Playwright's own Chromium. No secret is stored in the workflow: the
throwaway owner password is generated from the run id.

To reproduce it locally, run the same commands in the same order:

```bash
docker compose up -d db
DATABASE_URL='postgres://vh:vh@127.0.0.1:5432/vh_uomo?sslmode=disable' SEED_DEMO=true \
  SEED_OWNER_PASSWORD='local-owner-1' npm run build
DATABASE_URL='postgres://vh:vh@127.0.0.1:5432/vh_uomo?sslmode=disable' SEED_DEMO=true \
  SEED_OWNER_PASSWORD='local-owner-1' npm run start -- -p 3010
E2E_PORT=3010 E2E_OWNER_PASSWORD='local-owner-1' npm run test:e2e
```

`backend/` has its own workflow, `backend-ci.yml`, which runs PHPUnit against a Postgres service. It
proves the scaffold stays buildable; it does not prove a feature, because no feature is wired to it.

---

## Structure

```
src/
  app/
    layout.tsx  template.tsx  page.tsx     locale and RTL shell, header, footer, home
    collections/ product/                  catalogue, product page, variant picker, JSON-LD
    cart/ checkout/ atelier/ prive/        cart, checkout, confirmation, booking, membership
    account/ returns/ provenance/          client area, returns and exchanges, fabric provenance
    console/                               staff console: orders, stock, products, returns
    admin/                                 owner surfaces: dashboard, appointments, audit, export, password
    api/                                   the few route handlers (provenance lookup)
    actions.ts                             every server action: cart, auth, checkout, booking, admin
    robots.ts  sitemap.ts  error.tsx  not-found.tsx
  components/                              header, footer, cards, forms, motion, 3D signature piece
  lib/
    schema.ts                              SQL schema, applied idempotently on first connection
    db.ts                                  pg pool, query helpers, transactions, audit writer
    seed.ts                                catalogue, fabrics, variants, accounts
    catalog.ts cart.ts orders.ts appointments.ts returns.ts provenance.ts
    pricing.ts membership.ts money.ts validation.ts auth.ts ratelimit.ts whatsapp.ts
    strings.ts i18n.ts site.ts imagery.ts
tests/                                     vitest: pricing, membership, orders, auth, validation, appointments, returns, provenance
e2e/                                       Playwright: journey, performance, visual pass, screenshots
scripts/                                   reset-db, legacy single-file browser checks
docs/                                      blueprint, technical audit, ADRs, backup, this banner
backend/                                   isolated Laravel scaffold, not wired to the runtime
openapi/                                   API contract for the scaffold
.github/workflows/                         ci.yml, backend-ci.yml
Dockerfile  docker-compose.yml  .env.example
```

## Environment variables

Names only; `.env.example` documents each one and holds no real values.

`DATABASE_URL` (or `POSTGRES_URL`) · `PGPOOL_MAX` · `SITE_URL` · `NEXT_PUBLIC_WHATSAPP_NUMBER` ·
`SEED_DEMO` · `SEED_OWNER_EMAIL` · `SEED_OWNER_PASSWORD` · `SEED_STAFF_PASSWORD` · `SEED_CLIENT_PASSWORD` · `PORT` · `NODE_ENV`
· `VERCEL_PROJECT_PRODUCTION_URL` (set by Vercel) · test-only: `E2E_BASE`, `E2E_PORT`, `E2E_CHANNEL`,
`E2E_OWNER_EMAIL`, `E2E_OWNER_PASSWORD`, `E2E_SHOT_DIR`, `BASE_URL`, `SHOT_DIR`, `OWNER_EMAIL`,
`OWNER_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

There is no `SESSION_SECRET`: sessions are opaque random tokens whose SHA-256 is stored in the
database, so nothing is signed with a shared secret.

## Business rules

- **Money** is stored as integer piastres. Prices are VAT inclusive; the invoice shows the VAT contained in the total (14%).
- **Delivery** is banded by governorate: Cairo/Giza 120 EGP, Delta 150, Upper Egypt 180, remote 220. Free above 8,000 EGP, and always free for atelier collection.
- **Cash on delivery** adds 25 EGP.
- **VH Privé** discounts ready-to-wear by 3% (Silver, from 50,000 EGP lifetime), 7% (Gold, from 150,000) and 12% (Noir, from 400,000). Made-to-measure commissions are excluded, which is why the discount is computed per line.
- **Stock** is checked when an item is added and again inside the order transaction; a sold-out variant cannot be bought by racing two clients.
- **Orders** move `pending → confirmed → in_atelier → shipped → delivered`, with cancellation allowed before shipping. Cancelling returns the stock. Every transition is audited.
- **The atelier** takes bookings from tomorrow up to 21 days ahead, 11:00 to 19:30 in 45-minute slots, two clients per slot, closed on Fridays, with a 24-hour lead time.
- **Returns** are requested with an order number and the phone number on the order, inside the return window; staff approve, collect, refund and close, and every step is recorded.

## Backup and restore

`docs/BACKUP.md`: what to dump, how to verify a dump, retention, the restore procedure and the restore
drill. The database is the only state; there are no uploads and no local files to lose.

## Deploying

The site is live at **https://vh-uomo.vercel.app**, deployed from `main` on Vercel with a Neon Postgres.

Nothing in the app is Vercel-specific: no `@vercel/*` package, no edge runtime, no `vercel.json`, no
`VERCEL_` variable in the code path. The data layer is Postgres over TCP through `pg`, and
`next.config.ts` builds a standalone server bundle. Three ways out:

| Host | Command | What it needs |
| --- | --- | --- |
| Any Node host (Render, Fly, a VPS, Docker) | `docker compose up --build` or `node .next/standalone/server.js` | Node 22, `DATABASE_URL`, `SITE_URL` |
| Netlify | `bash deploy-netlify.sh` | A Netlify account and `NETLIFY_AUTH_TOKEN` |
| Cloudflare Workers | `bash deploy-cloudflare.sh` | A Cloudflare API token, account id and a Hyperdrive config for Postgres |

Deployment is gated, not per commit: the free Vercel plan has a daily limit, and the protocol allows at
most three deployments per project.

## Documentation

| File | What it holds |
| --- | --- |
| `ARCHITECTURE.md` | Stack, layers, data model, transactions, i18n, the Laravel scaffold, known limits |
| `SECURITY.md` | Authentication, request handling, headers, what is not covered yet |
| `CHANGELOG.md` | Every change, newest first |
| `DECISIONS.md` | Every decision taken on the owner's behalf, with the alternative it replaced |
| `CONTENT_NEEDS.md` | Every fact the maison must supply before the copy can be final |
| `ASSETS.md` | Licence and source of every photograph |
| `docs/BACKUP.md` | Backup, retention, restore and the restore drill |
| `docs/TECHNICAL_AUDIT.md` | The verified baseline the work started from |
| `docs/PROJECT_BLUEPRINT.md` | Scope, sitemap, journeys, acceptance criteria |
| `docs/ARCHITECTURE_DECISIONS.md` | ADRs, including the API extraction direction |

## Photography and licences

Every photograph on the storefront is licensed stock from [Pexels](https://www.pexels.com) under the
[Pexels License](https://www.pexels.com/license/): free to use, including commercially, with no
attribution required. Attribution is recorded in `ASSETS.md` anyway so the source of each image is
traceable.

The photographs illustrate the category of each garment. They are **not** photographs of VH Uomo stock,
of VH Uomo clients, or of the atelier. Replacing them with the maison's own photography means dropping
new files into `public/images/` with the same names and widths.

Each source file is served as WebP at two widths (800 and 400 px for portraits, 1200 and 600 px for
landscapes), cropped to the ratio the layout uses, and the markup carries `srcset`, `sizes`, an
intrinsic `width`/`height` and lazy loading below the fold.

## WhatsApp confirmation

There is no WhatsApp Business API here. The confirmation is a deep link:

- `NEXT_PUBLIC_WHATSAPP_NUMBER` holds the shop number in international digits. Nothing is hardcoded; with the value missing, the WhatsApp actions do not render at all.
- The success page shows **أكّد على واتساب** with a prefilled message: order number, every line with size, colour and quantity, the total including VAT, the payment method and the delivery address. The message follows the site language.
- When the order has no phone number, the success page asks for one, stores it on the order, then shows the button.
- The console order list has a per-order WhatsApp action that opens the chat with that customer and the same order summary.
- The text is URL-encoded, so Arabic, newlines and the EGP amount survive the trip into WhatsApp.

## Changing the owner password

Signed-in staff and owners can change their own password under `/admin/password`: the current password
is required, the new one is scrypt-hashed, and every other session on the account is signed out. The
seed only creates an account that does not exist, so a password set here is never overwritten later.

## Licence

Proprietary. Client work for VH Uomo / NDS Digital; all rights reserved. See `LICENSE`.
