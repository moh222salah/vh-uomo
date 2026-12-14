import { query, queryOne } from './db';

const SOLD = "('confirmed','in_atelier','shipped','delivered')";

export async function insights(days: number) {
  const since = new Date(Date.now() - (days || 3650) * 86_400_000).toISOString();
  const bucket = days === 0 || days > 30 ? 'month' : 'day';
  const [totals, series, statuses, top, queues] = await Promise.all([
    queryOne<{ orders: number; revenue: number; sold: number; clients: number }>(
      `SELECT COUNT(*) AS orders,
              COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS revenue,
              COUNT(*) FILTER (WHERE status IN ${SOLD}) AS sold,
              (SELECT COUNT(*) FROM users WHERE role = 'customer' AND created_at >= ?) AS clients
         FROM orders WHERE created_at >= ?`, [since, since]),
    query<{ label: string; value: number; orders: number }>(
      `SELECT to_char(created_at AT TIME ZONE 'Africa/Cairo', '${bucket === 'day' ? 'MM-DD' : 'YYYY-MM'}') AS label,
              COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS value, COUNT(*) AS orders
         FROM orders WHERE created_at >= ? GROUP BY 1 ORDER BY MIN(created_at)`, [since]),
    query<{ status: string; count: number }>('SELECT status, COUNT(*) AS count FROM orders WHERE created_at >= ? GROUP BY status ORDER BY count DESC', [since]),
    query<{ name_en: string; name_ar: string; qty: number }>(
      `SELECT i.name_en, i.name_ar, SUM(i.qty) AS qty FROM order_items i JOIN orders o ON o.id = i.order_id
        WHERE o.created_at >= ? AND o.status IN ${SOLD} GROUP BY i.name_en, i.name_ar ORDER BY qty DESC LIMIT 5`, [since]),
    queryOne<{ orders: number; returns: number; appointments: number; prive: number; soldout: number }>(
      `SELECT (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS orders,
              (SELECT COUNT(*) FROM return_requests WHERE status IN ('requested','approved','collected')) AS returns,
              (SELECT COUNT(*) FROM appointments WHERE status = 'requested') AS appointments,
              (SELECT COUNT(*) FROM prive_requests WHERE status = 'pending') AS prive,
              (SELECT COUNT(*) FROM variants WHERE stock = 0) AS soldout`),
  ]);
  return { totals: totals!, series, statuses, top, queues: queues! };
}
