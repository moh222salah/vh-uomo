import { AsyncLocalStorage } from 'node:async_hooks';
import { Pool, types, type PoolClient } from 'pg';
import { SCHEMA } from './schema';

// Timestamps come back as ISO strings, so the UI and the tests can slice and compare them
// the same way they did before the move from SQLite. 1184 = timestamptz, 1114 = timestamp.
types.setTypeParser(1184, (value: string) => new Date(value).toISOString());
types.setTypeParser(1114, (value: string) => new Date(`${value}Z`).toISOString());
// COUNT and other int8 results come back as strings by default; these numbers stay small.
types.setTypeParser(20, (value: string) => Number(value));

export type Row = Record<string, unknown>;

type Holder = { pool: Pool; ready: Promise<void> };

/** Anything that can run a statement: the pg pool, a transaction client, or a test database. */
export interface QueryRunner {
  query(sql: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount?: number | null }>;
}

let testRunner: QueryRunner | null = null;

/** Points the data layer at an in-process Postgres (PGlite) for tests. Pass null to restore the pool. */
export function setTestRunner(runner: QueryRunner | null): void {
  testRunner = runner;
}
const holder = globalThis as unknown as { __vhPool?: Holder };

/** The client of the transaction in progress, so helpers inside `transaction` share it. */
const txClient = new AsyncLocalStorage<PoolClient>();

function connectionString(): string {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Point it at a Postgres database, for example the connection string from the Vercel Neon integration.',
    );
  }
  return url;
}

function needsSsl(url: string): boolean {
  if (/[?&]sslmode=disable/.test(url)) return false;
  if (/localhost|127\\.0\\.0\\.1/.test(url)) return false;
  return true;
}

function holderFor(): Holder {
  if (!holder.__vhPool) {
    const url = connectionString();
    const pool = new Pool({
      connectionString: url,
      max: Number(process.env.PGPOOL_MAX ?? 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      // Validate remote PostgreSQL certificates; never silently accept an untrusted TLS peer.
      ssl: needsSsl(url) ? true : undefined,
    });
    holder.__vhPool = { pool, ready: pool.query(SCHEMA).then(() => undefined) };
  }
  return holder.__vhPool;
}

/** The pool, with the schema applied once per process. */
export async function db(): Promise<Pool> {
  const current = holderFor();
  await current.ready;
  return current.pool;
}

async function executor(): Promise<QueryRunner> {
  const client = txClient.getStore();
  if (client) return client as unknown as QueryRunner;
  if (testRunner) return testRunner;
  return db();
}

/**
 * Rewrites a statement written with SQLite conventions into Postgres:
 * `?` placeholders become `$1..$n` (quoted text is left alone) and
 * `datetime('now')` becomes `now()`.
 */
export function toPostgres(sql: string): string {
  let out = '';
  let index = 0;
  let quoted = false;
  for (let i = 0; i < sql.length; i += 1) {
    const char = sql[i]!;
    if (char === "'") {
      quoted = !quoted;
      out += char;
      continue;
    }
    if (!quoted && char === '?') {
      index += 1;
      out += `$${index}`;
      continue;
    }
    out += char;
  }
  return out.replace(/datetime\\('now'\\)/g, 'now()');
}

export async function query<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const runner = await executor();
  const result = await runner.query(toPostgres(sql), params as never[]);
  return result.rows as T[];
}

export async function queryOne<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

/**
 * Runs a statement and reports how many rows changed. For an INSERT that ends in
 * `RETURNING id`, `lastInsertRowid` carries the new row id.
 */
export async function run(sql: string, params: unknown[] = []): Promise<{ changes: number; lastInsertRowid: number }> {
  const runner = await executor();
  const result = await runner.query(toPostgres(sql), params as never[]);
  const first = result.rows[0] as { id?: number | string } | undefined;
  return {
    changes: result.rowCount ?? 0,
    lastInsertRowid: first?.id === undefined ? 0 : Number(first.id),
  };
}

/** Runs `fn` inside a transaction on one connection, rolling back on any thrown error. */
export async function transaction<T>(fn: () => Promise<T>): Promise<T> {
  const existing = txClient.getStore();
  if (existing) return fn();
  if (testRunner) {
    const runner = testRunner;
    await runner.query('BEGIN');
    try {
      const value = await fn();
      await runner.query('COMMIT');
      return value;
    } catch (error) {
      await runner.query('ROLLBACK');
      throw error;
    }
  }
  const pool = await db();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const value = await txClient.run(client, fn);
    await client.query('COMMIT');
    return value;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function audit(
  actorEmail: string,
  action: string,
  entity: string,
  entityId: string | number,
  detail?: string,
): Promise<void> {
  await run(
    'INSERT INTO audit_log (actor_email, action, entity, entity_id, detail) VALUES ($1, $2, $3, $4, $5)',
    [actorEmail, action, entity, String(entityId), detail ?? null],
  );
}
