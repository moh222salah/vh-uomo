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
| WhatsApp order confirmation through `wa.me` deep links (no WhatsApp API): the customer's button carries order number, items, total incl. VAT and the delivery address; the console has a matching action to the customer's number | Working, number from `NEXT_PUBLIC_WHATSAPP_NUMBER` |
| Floating WhatsApp action on every page, with a page-aware message (product, cart, checkout, order) | Working |
| SEO: metadata, Product JSON-LD, sitemap, robots | Working |
| Tests: pricing, membership, validation, auth, appointments, order placement | 31 passing |

### What is not wired yet (and is not claimed to be)

- **Card payments, later phase.** Checkout offers cash on delivery, bank transfer and atelier payment only. Online payment is a later phase of this project, not a defect: it needs a provider choice (Paymob, Fawry, Stripe) and merchant keys. The `payment_method` column and the order lifecycle are already shaped for it.
- **Transactional email.** No SMTP or provider is configured, so order and booking confirmations are shown on screen, not sent. The audit log records every state change for the operations team.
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

## WhatsApp confirmation

There is no WhatsApp Business API here. The confirmation is a deep link:

- `NEXT_PUBLIC_WHATSAPP_NUMBER` holds the shop number in international digits (`201113903070`). Nothing is hardcoded; with the value missing, the WhatsApp actions do not render at all.
- The success page shows **أكّد على واتساب** with a prefilled message: order number, every line with size, colour and quantity, the total including VAT, the payment method and the delivery address. The message follows the site language.
- When the order has no phone number, the success page asks for one, stores it on the order, then shows the button.
- The admin order list has a per-order WhatsApp action that opens the chat with that customer and the same order summary.
- The text is URL-encoded, so Arabic, newlines and the EGP amount survive the trip into WhatsApp.

## Photography and licences

Every photograph on the storefront is licensed stock from [Pexels](https://www.pexels.com) under the
[Pexels License](https://www.pexels.com/license/): free to use, including commercially, with no
attribution required. Attribution is recorded here anyway so the source of each image is traceable.

The photographs illustrate the category of each garment. They are **not** photographs of VH Uomo stock,
of VH Uomo clients, or of the atelier on Sherif Street. Replacing them with the maison's own
photography means dropping new files into `public/images/` with the same names and widths.

Each source file is served as WebP at two widths (800 and 400 px for portraits, 1200 and 600 px for
landscapes), cropped to the ratio the layout uses, and the markup carries `srcset`, `sizes`, an
intrinsic `width`/`height` and lazy loading below the fold.

| File base | Subject | Source |
|---|---|---|
| `hero-fitting` | A tailor measuring a client with a tape measure | https://www.pexels.com/photo/a-tailor-measuring-a-client-using-a-tape-measure-6766382/ |
| `atelier-workshop` | Tailor's workshop with custom suits and tools | https://www.pexels.com/photo/tailor-s-workshop-with-elegant-custom-suits-and-tools-41067767/ |
| `atelier-fabric` | Rolls of suiting fabrics and paper patterns | https://www.pexels.com/photo/rolls-of-assorted-fabrics-and-textiles-and-sewing-patterns-inside-tailor-atelier-3965543/ |
| `atelier-fitting` | A tailor measuring a man's sleeves | https://www.pexels.com/photo/a-tailor-measuring-a-man-s-sleeves-6765645/ |
| `studio-ties` | Interior of a modern tailor atelier and studio | https://www.pexels.com/photo/interior-of-modern-tailor-atelier-or-studio-3965556/ |
| `suit-blue` | Model in a navy dinner jacket | https://www.pexels.com/photo/handsome-model-in-dinner-jacket-20440142/ |
| `suit-tuxedo` | Portrait in a black suit and bow tie | https://www.pexels.com/photo/elegant-portrait-of-man-in-a-black-suit-and-bow-tie-34946637/ |
| `overcoat-camel` | Man in a beige overcoat on a city street | https://www.pexels.com/photo/stylish-man-in-beige-overcoat-on-city-street-29571692/ |
| `knit-linen` | Man in a light natural-fibre shirt | https://www.pexels.com/photo/man-in-a-linen-sweatshirt-18312640/ |
| `street-coat` | Man in an overcoat crossing the street | https://www.pexels.com/photo/a-stylish-man-in-an-overcoat-crossing-the-street-11585501/ |
| `accessories-watch` | Flat lay of a leather belt, a watch and fragrance | https://www.pexels.com/photo/elegant-men-s-fashion-accessories-flat-lay-34150927/ |
| `accessories-shoes` | Leather shoes and a belt in dramatic light | https://www.pexels.com/photo/elegant-men-s-accessories-in-dramatic-light-36028865/ |
| `suit-grey` | A man in a grey worsted suit | https://www.pexels.com/photo/a-man-in-gray-suit-jacket-14379314/ |
| `suit-plaid-detail` | Close crop of a grey checked suit jacket and tie | https://www.pexels.com/photo/man-in-gray-and-black-plaid-suit-jacket-5264948/ |
| `jacket-hanger` | A black evening jacket on a hanger | https://www.pexels.com/photo/elegant-black-and-white-suit-jackets-on-display-37987847/ |
| `tailor-jacket` | A tailor holding a finished grey jacket on a hanger | https://www.pexels.com/photo/bearded-man-holding-a-gray-suit-jacket-with-hanger-6050439/ |
| `turtleneck-white` | A man wearing a white merino roll neck | https://www.pexels.com/photo/man-in-white-turtleneck-sweater-9154587/ |
| `trousers-folded` | Folded cotton trousers stacked on a shelf | https://www.pexels.com/photo/stack-of-folded-denim-pants-on-the-shelves-6069083/ |
| `pocket-square` | A tan jacket with a folded silk pocket square | https://www.pexels.com/photo/close-up-of-beige-suit-jacket-with-pocket-square-29998298/ |
| `waistcoat-check` | A man in a checked waistcoat and matching trousers | https://www.pexels.com/photo/a-man-in-checkered-vest-and-pants-standing-on-the-white-background-4975612/ |

Which photograph a product or collection uses is set in `src/lib/imagery.ts`. Every product card carries
its own photograph, chosen so the image agrees with the card text (a grey suit for the charcoal flannel,
a black jacket on a hanger for the dinner jacket, folded trousers for the chinos).

## Deploying to another host

Nothing in this app is Vercel-specific: no `@vercel/*` package, no edge runtime, no
`vercel.json`, no `VERCEL_` environment variables. The data layer is Postgres over TCP
through `pg`, and `next.config.ts` builds a standalone server bundle. Three ways out:

| Host | One-line command | What it needs |
| --- | --- | --- |
| Netlify | `bash deploy-netlify.sh` | A Netlify account and a personal access token (`NETLIFY_AUTH_TOKEN`) |
| Cloudflare Workers | `bash deploy-cloudflare.sh` | A Cloudflare API token, account id, and a Hyperdrive config for Postgres |
| Any Node host (Render, Fly, a VPS) | `npm ci && npm run build && node .next/standalone/server.js` | Node 22 and the three runtime variables below |

Runtime variables in every case: `DATABASE_URL`, `SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`.
Netlify is the closest to drop-in; Cloudflare needs the OpenNext adapter and Hyperdrive
because Workers cannot open a plain TCP connection to Postgres.

## License

Proprietary. Client work for VH Uomo / NDS Digital; all rights reserved. See `LICENSE`.

## Changing the admin password

Signed-in staff and owners can change their own password under `/admin/password`: the current password is
required, the new one is scrypt-hashed, and every other session on the account is signed out. The seeded
accounts in `src/lib/seed.ts` are only created when they do not exist, so a password you set is never
overwritten by a later seed.
