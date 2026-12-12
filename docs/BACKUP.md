# Backup and restore

The database is the only state this application holds. There are no uploads and no
local file storage: photographs are build-time assets, and the session cookie carries
nothing but a random token whose hash lives in `sessions`. So one dump of the Postgres
database is a complete backup of the application.

Schema is applied idempotently by the application on first connection (`src/lib/schema.ts`,
`CREATE TABLE IF NOT EXISTS`), which means a dump of schema and data restores a working
system with no migration step.

## What to back up

| Item | Where it lives | How |
| --- | --- | --- |
| Catalogue, stock, orders, clients, appointments, return requests, audit log | Postgres (`DATABASE_URL`) | `pg_dump` |
| `DATABASE_URL`, `SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `SEED_OWNER_PASSWORD` | The host's environment (Vercel project settings) | The owner's password manager or the Instinct vault. Never in the repository. |
| Application source | GitHub `moh222salah/vh-uomo` | Already versioned; a clone is a full copy |

## Taking a dump

Custom format, compressed, one file per run:

```bash
pg_dump --format=custom --no-owner --no-privileges \
  --file="vh-uomo-$(date -u +%Y%m%dT%H%M%SZ).dump" \
  "$DATABASE_URL"
```

Against the local compose stack:

```bash
docker compose exec -T db pg_dump -U vh -d vh_uomo --format=custom > vh-uomo-local.dump
```

Verification of a dump without restoring it: `pg_restore --list vh-uomo-local.dump | head`
should list the fourteen tables and their sequences.

## Retention and off-host copies

- Keep 7 daily dumps and 4 weekly ones, on storage that is not the database host.
- The production database runs on Neon, whose paid plans keep a point-in-time restore
  window. That window is a safety net for a bad deploy, not a substitute for dumps you
  hold yourself: check the window on the current plan before relying on it.
- No automated dump job is configured in this repository. Until one is, the procedure
  above is manual, and the only automatic protection is the database host's own restore
  window.

## Restore

```bash
createdb vh_uomo_restored
pg_restore --no-owner --no-privileges --dbname vh_uomo_restored vh-uomo-20260101T000000Z.dump
```

Then point `DATABASE_URL` at the restored database and start the app. The first request
applies the schema again (a no-op on a restored database) and seeds nothing, because
`SEED_DEMO` only creates accounts and catalogue rows that do not already exist.

Verify the restore before switching traffic to it:

```sql
SELECT
  (SELECT count(*) FROM products)   AS products,
  (SELECT count(*) FROM variants)   AS variants,
  (SELECT count(*) FROM orders)     AS orders,
  (SELECT count(*) FROM order_items) AS order_lines,
  (SELECT count(*) FROM users)      AS users,
  (SELECT count(*) FROM appointments) AS appointments,
  (SELECT max(created_at) FROM orders) AS newest_order;
```

Compare `orders`, `users` and `newest_order` with the numbers taken from the source
database immediately before the dump. A restore that cannot be compared is not verified.

## Restore drill

Once per delivery phase, restore the newest dump into a scratch database and run the
counts above. A backup nobody has restored is a hope, not a backup.

## What is not covered

- No automated off-host dump job exists yet; adding one needs a storage destination the
  owner approves (S3-compatible bucket, or the host's scheduled backups).
- Sessions are not worth restoring: a restored `sessions` table would let old cookies work
  again. Delete its rows after a restore if the restore is for anything other than a
  full rollback.
