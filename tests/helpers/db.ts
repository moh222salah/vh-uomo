import { createTestDb, type TestDb } from './pglite';

let cached: TestDb | null = null;

/** One Postgres-in-WASM instance per test run, with the real schema applied. */
export async function getDb(): Promise<TestDb> {
  if (!cached) cached = await createTestDb();
  return cached;
}
