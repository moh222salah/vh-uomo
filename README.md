# VH Uomo

A working luxury menswear platform for **VH Uomo**, a Cairo maison: ready-to-wear storefront, made-to-measure atelier bookings, the VH Prive membership, client accounts and a staff administration panel. Arabic and English, RTL and LTR, one codebase.

Built as project **01 of 12** in the NDS Digital delivery roadmap, following the maison's own nine-step delivery cycle and five quality gates.

---

## What is actually working

This is a running application with a real database, not a mock-up.

| Area | Status |
| --- | --- |
| Catalogue with collections, fabrics, sizes, colours, per-variant stock | Working, Postgres-backed |
| Cart, quantity rules, stock validation, server-side pricing | Working |
| Checkout: address, governorate delivery bands, VAT, COD fee, Prive discount | Working |
| Order creation in one transaction with stock decrement, order number, audit entry | Working |
| Client accounts: register, sign in, session cookies, order history, appointments | Working |
| Atelier booking: 21-day calendar, 45-minute slots, two clients per slot, Friday closed, 24-hour lead time | Working |
| VH Prive: tiers, thresholds, discount application, membership requests | Working |
| Admin: dashboard, products and stock, orders with a status machine, appointments, audit log, CSV export | Working |
| Arabic / English with RTL | Working |
| SEO: metadata, Product JSON-LD, sitemap, robots | Working |
| Tests: pricing, membership, validation, auth, appointments, order placement | 31 passing |

### What is not wired yet (and is not claimed to be)

- **Card payments.** Checkout offers cash on delivery, bank transfer and atelier payment only. Adding a gateway (Paymob, Fawry, Stripe) is a scope decision plus merchant keys; the `payment_method` column and order lifecycle are ready for it.
- **Transactional email.** No SMTP or provider is configured, so order and booking confirmations are shown on screen, not sent. The audit log records every state change for the operations team.
- **Product photography.** Cards use a typographic panel tinted with the garment colour. Real photography is a content-readiness task, not a code gap.
- **Postgres and Redis.** The roadmap stack names PostgreSQL with Redis for caching. The data layer is written behind a small repository module so the swap is contained; see `ARCHITECTURE.md`.

Demo accounts are created by the seed and must be changed before any deployment:

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@vhuomo.example` | `ChangeMe!2026` |
| Staff (atelier) | `atelier@vhuomo.example` | `Atelier!2026` |
| Client | `client@example.com` | `Client!2026` |

---

## Quick start

Requirements: Node.js **20 or newer** and a Postgres database. Locally that can be a container or a free Neon/Supabase instance; on Vercel the Neon integration supplies `DATABASE_URL` for you.

```bash
npm install
cp .env.example .env          # set SESSION_SECRET, keep the rest for local work
npm run dev                   # http://localhost:3000
```

Point `DATABASE_URL` at an empty database. The first request applies the schema and seeds the catalogue, the team accounts and the demo client. Data persists across restarts and cold starts because it lives in Postgres, not in the function's filesystem.

```bash
npm run typecheck             # tsc --noEmit
npm test                      # vitest: 31 unit and integration tests
npm run build && npm start    # production build
```

Docker:

```bash
docker compose up --build     # http://localhost:3000, data in a named volume
```

---

## Structure

```
src/
  app/
    layout.tsx                locale + RTL shell, header, footer
    page.tsx                  maison home: hero, collections, winter edit, atelier, Prive
    collections/              collection index and per-collection catalogue
    product/[slug]/           product page, variant picker, Product JSON-LD
    cart/ checkout/           cart, checkout, order confirmation
    atelier/                  fitting and consultation booking
    prive/                    membership tiers and request form
    account/                  sign in, register, orders, appointments
    admin/                    guarded staff area: dashboard, products, orders, appointments, audit, CSV export
    actions.ts                all server actions (cart, auth, checkout, booking, admin)
  components/                 header, footer, product card, client forms
  lib/
    schema.ts                 SQL schema, applied idempotently
    db.ts                     Postgres pool, query helpers, transactions, audit writer
    seed.ts                   catalogue, fabrics, variants, accounts
    catalog.ts cart.ts orders.ts appointments.ts   domain and persistence
    pricing.ts membership.ts money.ts validation.ts auth.ts ratelimit.ts
    strings.ts i18n.ts        bilingual strings; server-only locale reader
tests/                        vitest suites
scripts/e2e.mjs               full browser run against a built server
```

---

## Business rules

- **Money** is stored as integer piastres. Prices are VAT inclusive; the invoice shows the VAT contained in the total (14%).
- **Delivery** is banded by governorate: Cairo/Giza 120 EGP, Delta 150, Upper Egypt 180, remote 220. Free above 8,000 EGP, and always free for atelier collection.
- **Cash on delivery** adds 25 EGP.
- **VH Prive** discounts ready-to-wear by 3% (Silver, from 50,000 EGP lifetime), 7% (Gold, from 150,000) and 12% (Noir, from 400,000). Made-to-measure commissions are excluded, which is why the discount is computed per line.
- **Stock** is checked when an item is added and again inside the order transaction; a sold-out variant cannot be bought by racing two clients.
- **Orders** move `pending → confirmed → in_atelier → shipped → delivered`, with cancellation allowed before shipping. Cancelling returns the stock. Every transition is audited.
- **The atelier** takes bookings from tomorrow up to 21 days ahead, 11:00 to 19:30 in 45-minute slots, two clients per slot, closed on Fridays, with a 24-hour lead time.

---

## Delivery status against the roadmap cycle

| Step | State |
| --- | --- |
| Discovery and audit | Scope taken from the NDS Digital roadmap; reference design at the maison's concept page |
| Architecture and planning | Data model, pricing rules, permissions and this document |
| UX/UI and brand | Implemented as the site itself, in both languages |
| Backend and database | Schema, domain rules, transactions, audit log |
| Frontend | All storefront pages, responsive at 390px and 1440px |
| Admin dashboard | Products, stock, orders, appointments, audit, CSV export, role gate |
| QA, security, privacy | 31 automated tests, typecheck, hardened headers, documented in `SECURITY.md` |
| Staging and production | Docker image and compose file ready; no hosting account is attached to this repository yet |
| Handover and operations | `README.md`, `ARCHITECTURE.md`, `SECURITY.md`, seed and reset scripts |

Two gates are therefore **not** met yet: staging/production proof (no host) and client acceptance. Nothing in this repository claims a production delivery.

---

## License

Proprietary. Client work for VH Uomo / NDS Digital; all rights reserved. See `LICENSE`.

## Changing the admin password

Signed-in staff and owners can change their own password under `/admin/password`: the current password is
required, the new one is scrypt-hashed, and every other session on the account is signed out. The seeded
accounts in `src/lib/seed.ts` are only created when they do not exist, so a password you set is never
overwritten by a later seed.
