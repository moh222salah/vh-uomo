import { query, queryOne } from './db';

const SOLD = "('confirmed','in_atelier','shipped','delivered')";
const DAY = 86_400_000;
const ZONE = 'Africa/Cairo';

export interface Totals {
  orders: number;
  revenue: number;
  sold: number;
  cancelled: number;
  clients: number;
  average: number;
}

export interface SeriesPoint {
  key: string;
  revenue: number;
  orders: number;
}

export interface Dashboard {
  days: number;
  granularity: 'day' | 'month';
  totals: Totals;
  previous: Totals | null;
  series: SeriesPoint[];
  statuses: Array<{ status: string; count: number }>;
  top: Array<{ name_en: string; name_ar: string; qty: number; revenue: number }>;
  payments: Array<{ method: string; count: number; revenue: number }>;
  regions: Array<{ name: string; count: number; revenue: number }>;
  stock: { variants: number; units: number; soldout: number; low: number };
  queues: { orders: number; returns: number; appointments: number; prive: number; soldout: number };
  recent: Array<{ order_number: string; name: string; governorate: string; total_cents: number; status: string; created_at: string }>;
}

const n = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function cairoKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** The instant of 00:00 Cairo time on a YYYY-MM-DD key. */
function cairoMidnight(key: string): Date {
  const guess = new Date(`${key}T00:00:00Z`);
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', hourCycle: 'h23' }).format(guess));
  return new Date(guess.getTime() - hour * 3_600_000);
}

/** The last `count` Cairo calendar days, oldest first, ending today. */
function dayKeys(count: number, now: Date): string[] {
  const anchor = new Date(`${cairoKey(now)}T12:00:00Z`).getTime();
  return Array.from({ length: count }, (_, index) => cairoKey(new Date(anchor - (count - 1 - index) * DAY)));
}

function monthKeys(first: string, last: string): string[] {
  if (!first) return [];
  const keys: string[] = [];
  let year = Number(first.slice(0, 4));
  let month = Number(first.slice(5, 7));
  for (let guard = 0; guard < 240; guard += 1) {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    keys.push(key);
    if (key >= last) break;
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return keys;
}

function iso(value: unknown): string {
  try {
    return new Date(value as string).toISOString();
  } catch {
    return '';
  }
}

async function totalsBetween(from: string, to: string | null): Promise<Totals> {
  const upper = to ? 'AND created_at < ?' : '';
  const row = await queryOne<Record<string, unknown>>(
    `SELECT COUNT(*) AS orders,
            COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS revenue,
            COUNT(*) FILTER (WHERE status IN ${SOLD}) AS sold,
            COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
            (SELECT COUNT(*) FROM users WHERE role = 'customer' AND created_at >= ? ${upper}) AS clients
       FROM orders WHERE created_at >= ? ${upper}`,
    to ? [from, to, from, to] : [from, from],
  );
  const revenue = n(row?.revenue);
  const sold = n(row?.sold);
  return { orders: n(row?.orders), revenue, sold, cancelled: n(row?.cancelled), clients: n(row?.clients), average: sold ? revenue / sold : 0 };
}

export async function dashboard(days: number): Promise<Dashboard> {
  const now = new Date();
  const granularity = days === 0 ? 'month' : 'day';
  const format = granularity === 'day' ? 'YYYY-MM-DD' : 'YYYY-MM';
  const keys = days > 0 ? dayKeys(days, now) : [];
  const since = days > 0
    ? cairoMidnight(keys[0] ?? cairoKey(now)).toISOString()
    : new Date(now.getTime() - 3650 * DAY).toISOString();
  const previousSince = days > 0 ? cairoMidnight(dayKeys(days * 2, now)[0] ?? cairoKey(now)).toISOString() : null;

  const [totals, previous, rawSeries, statuses, top, payments, regions, stock, queues, recent] = await Promise.all([
    totalsBetween(since, null),
    previousSince ? totalsBetween(previousSince, since) : Promise.resolve(null),
    query<{ label: string; value: number; orders: number }>(
      `SELECT to_char(created_at AT TIME ZONE '${ZONE}', '${format}') AS label,
              COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS value,
              COUNT(*) AS orders
         FROM orders WHERE created_at >= ? GROUP BY 1 ORDER BY 1`,
      [since],
    ),
    query<{ status: string; count: number }>(
      'SELECT status, COUNT(*) AS count FROM orders WHERE created_at >= ? GROUP BY status ORDER BY count DESC',
      [since],
    ),
    query<{ name_en: string; name_ar: string; qty: number; revenue: number }>(
      `SELECT i.name_en, i.name_ar, SUM(i.qty) AS qty, COALESCE(SUM(i.line_total_cents), 0) AS revenue
         FROM order_items i JOIN orders o ON o.id = i.order_id
        WHERE o.created_at >= ? AND o.status IN ${SOLD}
        GROUP BY i.name_en, i.name_ar ORDER BY qty DESC LIMIT 5`,
      [since],
    ),
    query<{ method: string; count: number; revenue: number }>(
      `SELECT payment_method AS method, COUNT(*) AS count,
              COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS revenue
         FROM orders WHERE created_at >= ? GROUP BY payment_method ORDER BY count DESC`,
      [since],
    ),
    query<{ name: string; count: number; revenue: number }>(
      `SELECT governorate AS name, COUNT(*) AS count,
              COALESCE(SUM(total_cents) FILTER (WHERE status IN ${SOLD}), 0) AS revenue
         FROM orders WHERE created_at >= ? GROUP BY governorate ORDER BY count DESC, name LIMIT 5`,
      [since],
    ),
    queryOne<Record<string, unknown>>(
      `SELECT COUNT(*) AS variants, COALESCE(SUM(stock), 0) AS units,
              COUNT(*) FILTER (WHERE stock = 0) AS soldout,
              COUNT(*) FILTER (WHERE stock BETWEEN 1 AND 2) AS low
         FROM variants`,
    ),
    queryOne<Record<string, unknown>>(
      `SELECT (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS orders,
              (SELECT COUNT(*) FROM return_requests WHERE status IN ('requested','approved','collected')) AS returns,
              (SELECT COUNT(*) FROM appointments WHERE status = 'requested') AS appointments,
              (SELECT COUNT(*) FROM prive_requests WHERE status = 'pending') AS prive,
              (SELECT COUNT(*) FROM variants WHERE stock = 0) AS soldout`,
    ),
    query<{ order_number: string; name: string; governorate: string; total_cents: number; status: string; created_at: string }>(
      'SELECT order_number, name, governorate, total_cents, status, created_at FROM orders ORDER BY created_at DESC LIMIT 6',
    ),
  ]);

  const byKey = new Map(rawSeries.map((row) => [String(row.label), row] as const));
  const labels = days > 0 ? keys : monthKeys(String(rawSeries[0]?.label ?? ''), cairoKey(now).slice(0, 7));
  const series: SeriesPoint[] = labels.map((key) => {
    const row = byKey.get(key);
    return { key, revenue: n(row?.value), orders: n(row?.orders) };
  });

  return {
    days,
    granularity,
    totals,
    previous,
    series,
    statuses: statuses.map((row) => ({ status: row.status, count: n(row.count) })),
    top: top.map((row) => ({ name_en: row.name_en, name_ar: row.name_ar, qty: n(row.qty), revenue: n(row.revenue) })),
    payments: payments.map((row) => ({ method: row.method, count: n(row.count), revenue: n(row.revenue) })),
    regions: regions.map((row) => ({ name: row.name ?? '', count: n(row.count), revenue: n(row.revenue) })),
    stock: { variants: n(stock?.variants), units: n(stock?.units), soldout: n(stock?.soldout), low: n(stock?.low) },
    queues: { orders: n(queues?.orders), returns: n(queues?.returns), appointments: n(queues?.appointments), prive: n(queues?.prive), soldout: n(queues?.soldout) },
    recent: recent.map((row) => ({ ...row, total_cents: n(row.total_cents), created_at: iso(row.created_at) })),
  };
}
