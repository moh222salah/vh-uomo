# Security

## Authentication

- Passwords are hashed with `scrypt` (16-byte random salt, 64-byte key) and compared with `timingSafeEqual`. Plain passwords are never stored or logged.
- Sessions are opaque 32-byte random tokens in an `httpOnly`, `SameSite=Lax` cookie, `Secure` in production. Only the SHA-256 of the token is stored, so a database leak does not hand over live sessions. Sessions expire after 30 days and expired rows are purged on the next sign-in.
- Roles are `customer`, `staff` and `owner`. `/admin` is guarded on the server by `requireStaff()`; the layout redirects before any admin page renders, so hiding links is not the control.
- Sign-in attempts are limited per email address (8 attempts per 15 minutes). Booking requests are limited per email (5 per hour).

## Request handling

- Every mutation is a server action, which Next.js protects against cross-site form posts by origin checks; combined with `SameSite=Lax` cookies this blocks classic CSRF.
- All input is validated server-side (`lib/validation.ts`): email shape, Egyptian mobile normalisation, address length, payment method allow-list. Client-side validation is a convenience only.
- Prices, discounts, delivery and totals are computed on the server from the database, never from submitted values.
- Stock is re-checked inside the order transaction, so a client cannot buy more than exists by replaying a request.

## Response hardening

`next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and HSTS on every route, and disables the `X-Powered-By` header.

## Data and privacy

- The database holds the minimum needed to fulfil an order: name, mobile, email, address, order history and fitting appointments.
- Card data never reaches this application; there is no card payment integration in this build.
- The audit log records actor, action, entity and a short detail for every order, stock, appointment and catalogue change. It is visible to staff only.
- `.env` and `data/*.db` are git-ignored. `SESSION_SECRET` must be generated per environment (`openssl rand -hex 32`).

## Before any production deployment

1. Change the seeded accounts, or delete them and create real ones.
2. Set `SESSION_SECRET`, `SEED_DEMO=false`, and a database path on persistent storage.
3. Put the app behind HTTPS only; HSTS is already sent.
4. Enable point-in-time recovery and backups on the Postgres instance (Neon keeps a restore window).
5. Replace the in-process rate limiter with Redis if more than one instance runs.

## Reporting

Security issues go to the maison's technical owner. Do not open a public issue for a vulnerability.
