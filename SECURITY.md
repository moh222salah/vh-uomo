# Security

What the code enforces today, and what it does not yet. Nothing here is aspirational: each line can
be checked against a file in this repository.

## Authentication

- Passwords are hashed with `scrypt` (16-byte random salt, 64-byte key) and compared with
  `timingSafeEqual`. Plain passwords are never stored or logged. `src/lib/auth.ts`.
- Sessions are opaque 32-byte random tokens in an `httpOnly`, `SameSite=Lax`, `path=/` cookie, marked
  `Secure` when `NODE_ENV=production`. Only the SHA-256 of the token is stored, so a database leak does
  not hand over live sessions. Sessions last 30 days and expired rows are purged on the next sign-in.
- There is no session signing secret, because nothing is signed: the token is random and only its hash
  is stored.
- Roles are `customer`, `staff` and `owner`. Both staff areas are guarded on the server before they
  render: `src/app/console/layout.tsx` and `src/app/admin/layout.tsx` call `requireStaff()`, which
  redirects to the sign-in page. Hiding a link is not the control.
- Sign-in is limited per email address (8 attempts per 15 minutes). Registration (5/hour), checkout
  (10/hour), atelier booking (5/hour), Privé requests (5/hour), return requests (5/hour per phone) and
  the order-phone step (10 per 15 minutes) are limited too. `src/lib/ratelimit.ts`.

## Request handling

- Every mutation is a server action, which Next.js protects against cross-site form posts by checking
  the request origin; combined with `SameSite=Lax` cookies this blocks classic CSRF.
- All input is validated server-side in `src/lib/validation.ts`: email shape, Egyptian mobile
  normalisation, address length, password rules, payment-method allow-list. Client-side validation is
  a convenience only.
- Prices, discounts, delivery and totals are computed on the server from the database, never from
  submitted values.
- Stock is re-checked inside the order transaction, so a client cannot buy more than exists by
  replaying a request, and order and appointment status changes take a row lock before acting.

## Response hardening

`next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`,
`Permissions-Policy` and `Strict-Transport-Security` on every route, and disables `X-Powered-By`.

**Not set yet:** a Content-Security-Policy. It is the one hardening header missing, and it needs a
pass over the inline styles and the 3D bundle before it can be enforced without breaking the page.

## Secrets

- No secret belongs in this repository, and none is: the workflows hold no secrets, and the `e2e` job
  generates a throwaway owner password from the run id against a database that exists only for that
  job.
- `.env` and `.env.*` are git-ignored; `.env.example` documents every variable with no real values.
- The owner's database URL and account passwords live in the host's environment and in the owner's
  password manager or vault, never in a commit, an issue or a chat message.
- The seeded accounts are created only when they do not exist, so a password changed in the console is
  never overwritten by a later seed.

- `src/lib/seed.ts` holds no password of any kind. The owner account is created only from
  `SEED_OWNER_PASSWORD`, and a production process refuses to seed a fresh database without it rather
  than creating an account nobody chose a password for. The two demo accounts are created only when
  `SEED_STAFF_PASSWORD` and `SEED_CLIENT_PASSWORD` are set. Every seeded password must pass the same
  strength rule as a registration, and every insert is `ON CONFLICT DO NOTHING`, so the seed never
  touches an account that already exists.

## Data and privacy

- The database holds the minimum needed to fulfil an order: name, mobile, email, address, order
  history, fitting appointments and any return request.
- Card data never reaches this application; there is no card payment integration in this build.
- The audit log records actor, action, entity and a short detail for every order, stock, appointment,
  catalogue and return change. It is visible to staff only.
- Photographs are licensed stock (see `ASSETS.md`), not client images.

## Backup

`docs/BACKUP.md` holds the dump, retention, restore and restore-drill procedure. The database is the
only state: there are no uploads and no local files.

## Before any production deployment

1. Set `SEED_DEMO=false`, or change the seeded accounts and delete the ones you do not need.
2. Set `DATABASE_URL` to the production database and confirm the host presents a valid certificate
   (the app validates TLS for every non-loopback host and only skips it for `localhost`/`127.0.0.1`
   or an explicit `sslmode=disable`).
3. Put the app behind HTTPS only; HSTS is already sent.
4. Turn on point-in-time recovery or scheduled dumps at the database host, and run the restore drill in
   `docs/BACKUP.md` once before relying on it.
5. Replace the in-process rate limiter with a shared store if more than one instance runs.
6. Add the Content-Security-Policy once the inline-style pass is done.

## Reporting

Security issues go to the maison's technical owner. Do not open a public issue for a vulnerability.
