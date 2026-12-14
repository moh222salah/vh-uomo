import { query, run } from './db';
import type { Order } from './types';
import type { AppointmentRow } from './appointments';
import type { ReturnRequest } from './returns';

export interface Event { at: string; entity: string; ref: string; action: string; to: string }

/**
 * Everything one account may see. Each query is scoped by ownership (user_id), and the history is
 * read only for records that passed that scope. Staff names are never selected.
 */
export async function accountData(userId: number) {
  const orders = await query<Order>('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [userId]);
  const appointments = await query<AppointmentRow>('SELECT * FROM appointments WHERE user_id = ? ORDER BY slot DESC', [userId]);
  const returns = await query<ReturnRequest>(
    'SELECT r.* FROM return_requests r JOIN orders o ON o.order_number = r.order_number WHERE o.user_id = ? ORDER BY r.id DESC', [userId]);
  const prive = await query<{ id: number; status: string; created_at: string }>(
    'SELECT id, status, created_at FROM prive_requests WHERE user_id = ? ORDER BY id DESC', [userId]);
  const items = await query<{ order_id: number; name_en: string; name_ar: string; size: string; color_en: string; color_ar: string; qty: number; line_total_cents: number }>(
    'SELECT i.* FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.user_id = ? ORDER BY i.id', [userId]);

  const log = await query<{ created_at: string; entity: string; entity_id: string; action: string; detail: string | null }>(
    `SELECT created_at, entity, entity_id, action, detail FROM audit_log
      WHERE (entity = 'order' AND entity_id = ANY(?))
         OR (entity = 'appointment' AND entity_id = ANY(?))
         OR (entity = 'return_request' AND entity_id = ANY(?))
      ORDER BY id DESC LIMIT 200`,
    [orders.map((o) => o.order_number), appointments.map((a) => String(a.id)), returns.map((r) => r.reference)]);
  const events: Event[] = log.map((row) => ({
    at: row.created_at,
    entity: row.entity,
    ref: row.entity_id,
    action: row.action,
    // Status rows read "old -> new"; only the new state matters to the client.
    to: row.action.endsWith('.status') ? (row.detail ?? '').split(/->|→/).pop()!.trim() : '',
  }));

  return { orders, items, appointments, returns, prive, events };
}

export async function otherSessionCount(userId: number): Promise<number> {
  const rows = await query<{ count: number }>("SELECT COUNT(*) AS count FROM sessions WHERE user_id = ? AND expires_at > datetime('now')", [userId]);
  return Math.max(0, Number(rows[0]?.count ?? 1) - 1);
}

export async function updateProfile(userId: number, name: string, phone: string | null): Promise<void> {
  await run('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, userId]);
}
