import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { getCurrentUser } from './auth';
import { queryOne, run } from './db';

const COOKIE = 'vh_orders';
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

/** Remembers, in this browser only, that it placed the order. */
export async function grantOrderAccess(orderNumber: string): Promise<void> {
  const token = randomBytes(24).toString('hex');
  await run('UPDATE orders SET access_hash = ? WHERE order_number = ?', [hash(token), orderNumber]);
  const store = await cookies();
  const kept = (store.get(COOKIE)?.value ?? '').split('.').filter(Boolean).slice(-9);
  store.set(COOKIE, [...kept, token].join('.'), {
    httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 30,
  });
}

/** Staff, the account that owns the order, or the browser that placed it. An order number alone is not enough. */
export async function canViewOrder(orderNumber: string): Promise<boolean> {
  const row = await queryOne<{ user_id: number | null; access_hash: string | null }>(
    'SELECT user_id, access_hash FROM orders WHERE order_number = ?', [orderNumber],
  );
  if (!row) return false;
  const user = await getCurrentUser();
  if (user && (user.role !== 'customer' || user.id === row.user_id)) return true;
  if (!row.access_hash) return false;
  const tokens = ((await cookies()).get(COOKIE)?.value ?? '').split('.').filter(Boolean);
  return tokens.some((token) => hash(token) === row.access_hash);
}
