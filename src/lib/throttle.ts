import { queryOne } from './db';

/** Fixed window kept in Postgres, so every serverless instance shares one count. */
export async function throttle(key: string, limit = 8, windowMs = 15 * 60 * 1000, now = Date.now()): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const row = await queryOne<{ hits: number; reset_at: string }>(
    `INSERT INTO rate_limits AS r (bucket, hits, reset_at) VALUES (?, 1, ?)
     ON CONFLICT (bucket) DO UPDATE SET
       hits = CASE WHEN r.reset_at <= ? THEN 1 ELSE r.hits + 1 END,
       reset_at = CASE WHEN r.reset_at <= ? THEN ? ELSE r.reset_at END
     RETURNING hits, reset_at`,
    [key, now + windowMs, now, now, now + windowMs],
  );
  return {
    allowed: Number(row?.hits ?? 1) <= limit,
    retryAfterSeconds: Math.max(1, Math.ceil((Number(row?.reset_at ?? now) - now) / 1000)),
  };
}
