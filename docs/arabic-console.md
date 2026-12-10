# Arabic admin console and Arabic URLs

Two pieces, both additive: a staff console at `/الإدارة`, and Arabic public URLs that sit in
front of the existing English routes. No existing file was edited for either.

## Arabic URLs

`src/middleware.ts` holds one table of `[Arabic public path, internal path]` pairs.

- An Arabic request is **rewritten** onto the internal page. The address bar, shared links and
  search results stay Arabic; the code keeps readable English route folders (Next's router does
  not match non-ASCII folder names, so `src/app/المجموعات/page.tsx` is not a usable route).
- An English request is **redirected** (308) to its Arabic URL, so every link already in the
  wild, every bookmark and the storefront's own internal links keep working.
- On an Arabic URL the `vh_locale=ar` cookie is pinned, so the root layout renders
  `lang="ar" dir="rtl"` without any page having to set it.

| Arabic URL | Internal route |
| --- | --- |
| `/المجموعات` | `/collections` |
| `/المجموعات/[slug]` | `/collections/[slug]` |
| `/المنتج/[slug]` | `/product/[slug]` |
| `/الأتيليه` | `/atelier` |
| `/بريفيه` | `/prive` |
| `/السلة` | `/cart` |
| `/الدفع` | `/checkout` |
| `/الدفع/تم/[orderNumber]` | `/checkout/success/[orderNumber]` |
| `/حسابي` | `/account` |
| `/حسابي/دخول` | `/account/login` |
| `/حسابي/تسجيل` | `/account/register` |
| `/الإدارة` | `/console` |
| `/الإدارة/الطلبات` | `/console/orders` |
| `/الإدارة/الطلبات/[orderNumber]` | `/console/orders/[orderNumber]` |
| `/الإدارة/المنتجات` | `/console/products` |
| `/الإدارة/المنتجات/[id]` | `/console/products/[id]` |
| `/الإدارة/المخزون` | `/console/stock` |

## The console

`src/app/console/`, staff only through the existing `requireStaff()` session check.

- **لوحة القيادة** — orders awaiting confirmation, confirmed revenue, stock on hand, the last
  orders, the last audit entries, and a plain statement of what the console does and does not do.
- **الطلبات** — every order with its status, and for each one who confirmed it and when, read
  from `audit_log` rather than inferred from the status. An order page shows the confirmation
  state, the allowed next transitions (the same transition table the store enforces), the line
  items, the money breakdown, the customer, and the status history.
- **المنتجات** — both names, both summaries, price, published and featured state, plus
  publish/archive.
- **المخزون** — stock per size and colour as one sheet; saving writes only the rows whose number
  changed, and every change gets an audit line.

All writes go through `src/app/console/actions.ts` (`'use server'`), which re-checks the staff
session, validates the input, and writes to the same Postgres tables the storefront reads.

## Not done here, on purpose

- No schema change, no new table, no new column.
- No deploy. The console is a branch, not a release.
- The existing `/admin` console is untouched and still works; nothing redirects it.

## One integration change this could not make

The shared sign-in action in `src/app/actions.ts` does `redirect(next)` with the raw `next`
value. A raw Arabic path in a `Location` header throws `ERR_INVALID_CHAR` and the sign-in fails
with a 500. The console works around it by passing `encodeURI('/الإدارة')` as `next`, but the
real fix belongs in that file:

```ts
redirect(next.startsWith('/') ? encodeURI(next) : '/account');
```
