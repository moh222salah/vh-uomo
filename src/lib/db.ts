import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SCHEMA } from './schema';

export type Row = Record<string, unknown>;

type Holder = { db?: DatabaseSync; seeded?: boolean };
const holder = globalThis as unknown as { __vhDb?: Holder };
holder.__vhDb ??= {};

export function databasePath(): string {
  return process.env.DATABASE_PATH ?? join(process.cwd(), 'data', 'vh.db');
}

/** Single process-wide SQLite handle, reused across hot reloads and requests. */
export function db(): DatabaseSync {
  if (holder.__vhDb?.db) return holder.__vhDb.db;
  const path = databasePath();
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const handle = new DatabaseSync(path);
  handle.exec('PRAGMA journal_mode = WAL');
  handle.exec('PRAGMA foreign_keys = ON');
  handle.exec(SCHEMA);
  holder.__vhDb = { db: handle, seeded: false };
  return handle;
}

export function query<T = Row>(sql: string, params: unknown[] = []): T[] {
  const statement = db().prepare(sql);
  return statement.all(...(params as never[])) as T[];
}

export function queryOne<T = Row>(sql: string, params: unknown[] = []): T | null {
  const statement = db().prepare(sql);
  const row = statement.get(...(params as never[]));
  return (row as T | undefined) ?? null;
}

export function run(sql: string, params: unknown[] = []): { changes: number; lastInsertRowid: number } {
  const statement = db().prepare(sql);
  const result = statement.run(...(params as never[]));
  return {
    changes: Number(result.changes ?? 0),
    lastInsertRowid: Number(result.lastInsertRowid ?? 0),
  };
}

/** Runs `fn` inside a write transaction, rolling back on any thrown error. */
export function transaction<T>(fn: () => T): T {
  const handle = db();
  handle.exec('BEGIN IMMEDIATE');
  try {
    const value = fn();
    handle.exec('COMMIT');
    return value;
  } catch (error) {
    handle.exec('ROLLBACK');
    throw error;
  }
}

export function audit(actorEmail: string, action: string, entity: string, entityId: string | number, detail?: string): void {
  run(
    'INSERT INTO audit_log (actor_email, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?)',
    [actorEmail, action, entity, String(entityId), detail ?? null],
  );
}
