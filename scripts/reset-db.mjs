// Drops every table so the next request reapplies the schema and reseeds.
import { Client } from 'pg';

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const client = new Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false } });
await client.connect();
const { rows } = await client.query(
  "SELECT tablename FROM pg_tables WHERE schemaname = 'public'",
);
for (const { tablename } of rows) {
  await client.query(`DROP TABLE IF EXISTS "${tablename}" CASCADE`);
}
await client.end();
console.log(`Dropped ${rows.length} tables. The next request reapplies the schema and reseeds.`);
