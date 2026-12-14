import { query } from './db';
import { ordersCsv } from './orders';
import type { Permission } from './permissions';

export const REPORTS = ['orders', 'customers', 'returns', 'appointments', 'stock'] as const;
export type ReportKind = (typeof REPORTS)[number];

export const REPORT_PERMISSION: Record<ReportKind, Permission> = {
  orders: 'orders', customers: 'customers', returns: 'returns', appointments: 'appointments', stock: 'catalog',
};

/** Cells that start with a formula character are neutralised so a spreadsheet never runs them. */
export function toCsv(header: string[], rows: unknown[][]): string {
  const cell = (value: unknown) => `"${String(value ?? '').replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;
  return [header, ...rows].map((line) => line.map(cell).join(',')).join('\n');
}

export async function reportCsv(kind: ReportKind): Promise<string> {
  if (kind === 'orders') return ordersCsv();
  if (kind === 'customers') {
    const rows = await query<{ id: number; name: string; email: string; phone: string | null; membership_tier: string; created_at: string; orders: number; spend: number }>(
      `SELECT u.id, u.name, u.email, u.phone, u.membership_tier, u.created_at, COUNT(o.id) AS orders,
              COALESCE(SUM(o.total_cents) FILTER (WHERE o.status <> 'cancelled'), 0) AS spend
         FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.role = 'customer' GROUP BY u.id ORDER BY u.id DESC`);
    return toCsv(['id', 'name', 'email', 'phone', 'membership', 'joined', 'orders', 'spend_egp'],
      rows.map((r) => [r.id, r.name, r.email, r.phone, r.membership_tier, r.created_at, r.orders, (Number(r.spend) / 100).toFixed(2)]));
  }
  if (kind === 'returns') {
    const rows = await query<{ reference: string; order_number: string; kind: string; reason: string; status: string; within_window: number; created_at: string }>(
      'SELECT reference, order_number, kind, reason, status, within_window, created_at FROM return_requests ORDER BY id DESC');
    return toCsv(['reference', 'order_number', 'kind', 'reason', 'status', 'within_window', 'created_at'],
      rows.map((r) => [r.reference, r.order_number, r.kind, r.reason, r.status, r.within_window ? 'yes' : 'no', r.created_at]));
  }
  if (kind === 'appointments') {
    const rows = await query<{ id: number; name: string; email: string; phone: string; kind: string; slot: string; status: string; created_at: string }>(
      'SELECT id, name, email, phone, kind, slot, status, created_at FROM appointments ORDER BY slot DESC');
    return toCsv(['id', 'name', 'email', 'phone', 'kind', 'slot', 'status', 'created_at'],
      rows.map((r) => [r.id, r.name, r.email, r.phone, r.kind, r.slot, r.status, r.created_at]));
  }
  const rows = await query<{ product: string; size: string; color_en: string; sku: string; stock: number }>(
    `SELECT p.name_en AS product, v.size, v.color_en, v.sku, v.stock FROM variants v JOIN products p ON p.id = v.product_id ORDER BY p.name_en, v.size`);
  return toCsv(['product', 'size', 'colour', 'sku', 'stock'], rows.map((r) => [r.product, r.size, r.color_en, r.sku, r.stock]));
}

export async function reportCounts(): Promise<Record<ReportKind, number>> {
  const row = await query<Record<ReportKind, number>>(
    `SELECT (SELECT COUNT(*) FROM orders) AS orders, (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
            (SELECT COUNT(*) FROM return_requests) AS returns, (SELECT COUNT(*) FROM appointments) AS appointments,
            (SELECT COUNT(*) FROM variants) AS stock`);
  return row[0]!;
}
