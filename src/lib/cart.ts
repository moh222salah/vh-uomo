import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { query, queryOne, run } from './db';
import type { CartLine } from './types';

export const CART_COOKIE = 'vh_cart';
const MAX_QTY = 10;

export async function readCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

/** Reads the cart token, creating and persisting one when a mutation needs it. */
export async function ensureCartToken(): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing) return existing;
  const token = randomBytes(18).toString('hex');
  store.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 60,
  });
  return token;
}

export async function readCart(token: string | null): Promise<CartLine[]> {
  if (!token) return [];
  const rows = await query<CartLine>(
    `SELECT ci.variant_id AS "variantId",
            p.slug AS "productSlug",
            p.name_en AS "productName",
            v.size AS size,
            v.color_en AS color,
            p.price_cents AS "unitPriceCents",
            ci.qty AS qty,
            v.stock AS stock,
            p.made_to_measure AS "madeToMeasure"
       FROM cart_items ci
       JOIN variants v ON v.id = ci.variant_id
       JOIN products p ON p.id = v.product_id
      WHERE ci.cart_token = ?
      ORDER BY ci.added_at, ci.id`,
    [token],
  );
  return rows.map((line) => ({ ...line, madeToMeasure: Boolean(line.madeToMeasure) }));
}

export async function cartCount(token: string | null): Promise<number> {
  if (!token) return 0;
  const row = await queryOne<{ qty: number }>('SELECT COALESCE(SUM(qty), 0) AS qty FROM cart_items WHERE cart_token = ?', [token]);
  return Number(row?.qty ?? 0);
}

export class CartError extends Error {}

export async function addItem(token: string, variantId: number, qty = 1): Promise<void> {
  const variant = await queryOne<{ id: number; stock: number }>('SELECT id, stock FROM variants WHERE id = ?', [variantId]);
  if (!variant) throw new CartError('This size is no longer available.');
  const current = await queryOne<{ qty: number }>('SELECT qty FROM cart_items WHERE cart_token = ? AND variant_id = ?', [token, variantId]);
  const next = Math.min(MAX_QTY, (current?.qty ?? 0) + Math.max(1, qty));
  if (next > variant.stock) throw new CartError(`Only ${variant.stock} left in this size.`);
  if (current) {
    await run('UPDATE cart_items SET qty = ? WHERE cart_token = ? AND variant_id = ?', [next, token, variantId]);
  } else {
    await run('INSERT INTO cart_items (cart_token, variant_id, qty) VALUES (?, ?, ?)', [token, variantId, next]);
  }
}

export async function setQty(token: string, variantId: number, qty: number): Promise<void> {
  if (qty <= 0) {
    await removeItem(token, variantId);
    return;
  }
  const variant = await queryOne<{ stock: number }>('SELECT stock FROM variants WHERE id = ?', [variantId]);
  if (!variant) return;
  const next = Math.min(qty, MAX_QTY, variant.stock);
  if (next <= 0) {
    await removeItem(token, variantId);
    return;
  }
  await run('UPDATE cart_items SET qty = ? WHERE cart_token = ? AND variant_id = ?', [next, token, variantId]);
}

export async function removeItem(token: string, variantId: number): Promise<void> {
  await run('DELETE FROM cart_items WHERE cart_token = ? AND variant_id = ?', [token, variantId]);
}

export async function clearCart(token: string): Promise<void> {
  await run('DELETE FROM cart_items WHERE cart_token = ?', [token]);
}

/** Merges a guest cart into the client's saved cart after sign-in. */
export async function mergeCarts(fromToken: string, toToken: string): Promise<void> {
  const lines = await query<{ variant_id: number; qty: number }>('SELECT variant_id, qty FROM cart_items WHERE cart_token = ?', [fromToken]);
  for (const line of lines) {
    const existing = await queryOne<{ qty: number }>('SELECT qty FROM cart_items WHERE cart_token = ? AND variant_id = ?', [toToken, line.variant_id]);
    if (existing) {
      await run('UPDATE cart_items SET qty = ? WHERE cart_token = ? AND variant_id = ?', [Math.min(MAX_QTY, existing.qty + line.qty), toToken, line.variant_id]);
    } else {
      await run('INSERT INTO cart_items (cart_token, variant_id, qty) VALUES (?, ?, ?)', [toToken, line.variant_id, line.qty]);
    }
  }
  await clearCart(fromToken);
}
