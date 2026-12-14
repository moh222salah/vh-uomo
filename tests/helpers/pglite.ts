import { PGlite } from '@electric-sql/pglite';
import { SCHEMA } from '@/lib/schema';
import { setTestRunner } from '@/lib/db';

export interface TestDb {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>;
  exec: (sql: string) => Promise<void>;
  reset: () => Promise<void>;
}

/**
 * A real Postgres in WASM, so the schema and the queries are exercised with the
 * same SQL dialect the deployment runs on.
 */
export async function createTestDb(): Promise<TestDb> {
  const client = new PGlite();
  await client.exec(SCHEMA);
  const query = async (sql: string, params?: unknown[]) => {
    const result = await client.query(sql, params as never[]);
    return { rows: result.rows as unknown[] };
  };
  setTestRunner({ query });
  return {
    query,
    exec: async (sql: string) => {
      await client.exec(sql);
    },
    reset: async () => {
      await client.exec(
        'TRUNCATE content_revisions, audit_log, prive_requests, appointments, order_items, orders, cart_items, variants, products, fabrics, collections, sessions, users RESTART IDENTITY CASCADE',
      );
    },
  };
}
