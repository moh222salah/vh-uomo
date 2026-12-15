/**
 * Returns and exchanges.
 *
 * A return request is a record the maison acts on by hand. The site stores it,
 * gives it a reference and shows the status that is recorded; it never approves a
 * return, books a courier or moves money. The page that uses this module says so
 * in words, in both languages.
 *
 * The windows come from Egypt's Consumer Protection Law 181/2018: Article 17
 * (exchange or return within 14 days of receipt, no reason required), Article 21
 * (30 days for defective goods) and Article 40 (withdrawal from a distance
 * contract within 14 days of receipt).
 */
import { audit, query, queryOne, run } from './db';
import { throttle } from './throttle';
import { normalizePhone } from './validation';
import type { Locale } from './types';

export const RETURN_WINDOW_DAYS = 14;
export const DEFECT_WINDOW_DAYS = 30;

/** How many days after the window a request is still worth a person's look. */
const REVIEW_GRACE_DAYS = 30;

export const RETURN_REASONS = ['size', 'fit', 'colour', 'quality', 'wrong-item', 'changed-mind', 'other'] as const;
export type ReturnReason = (typeof RETURN_REASONS)[number];

/** Reasons that describe a defect or a wrong piece: the 30-day window applies, not the 14-day one. */
const DEFECT_REASONS: readonly ReturnReason[] = ['quality', 'wrong-item'];

export const RETURN_KINDS = ['return', 'exchange'] as const;
export type ReturnKind = (typeof RETURN_KINDS)[number];

export const RETURN_STATUSES = ['requested', 'approved', 'rejected', 'collected', 'refunded', 'closed'] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];

/** Which status the team may move a request to next. Nothing moves on its own. */
export const RETURN_FLOW: Record<ReturnStatus, ReturnStatus[]> = {
  requested: ['approved', 'rejected'],
  approved: ['collected', 'rejected'],
  collected: ['refunded', 'closed'],
  refunded: ['closed'],
  rejected: [],
  closed: [],
};

export function nextReturnStatuses(status: ReturnStatus): ReturnStatus[] {
  return RETURN_FLOW[status] ?? [];
}

const OPEN_STATUSES: ReturnStatus[] = ['requested', 'approved', 'collected'];

export interface ReturnRequest {
  id: number;
  reference: string;
  order_number: string;
  phone: string;
  kind: ReturnKind;
  reason: ReturnReason;
  items: string | null;
  note: string | null;
  status: ReturnStatus;
  within_window: number;
  created_at: string;
}

/**
 * `return_requests` is created with the rest of the schema, which is applied when
 * the pool is first used, so there is nothing to create here. The function stays
 * because callers await it before touching the table.
 */
export async function ensureReturnTable(): Promise<void> {
  await Promise.resolve();
}

export type ReturnFailure =
  | 'invalid_order'
  | 'invalid_phone'
  | 'invalid_kind'
  | 'invalid_reason'
  | 'order_not_found'
  | 'phone_mismatch'
  | 'rate_limited'
  | 'failed';

export interface ReturnInput {
  orderNumber: string;
  phone: string;
  kind: string;
  reason: string;
  items?: string;
  note?: string;
}

export type ReturnOutcome =
  | { ok: true; reference: string; status: ReturnStatus; withinWindow: boolean }
  | { ok: false; code: ReturnFailure | 'duplicate'; reference?: string };

export const ORDER_NUMBER_PATTERN = /^VH-\d{8}-[A-Z0-9]{4}$/;

function reference(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RET-${stamp}-${suffix}`;
}

/** A timestamp for a person to read, in the shop's own timezone. */
export function formatStamp(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 16);
  // Words rather than a numeric slash date: Arabic-Indic digits around slashes
  // reorder unpredictably inside a right-to-left paragraph.
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: locale === 'ar' ? 'long' : 'short',
    year: 'numeric',
    hour: locale === 'ar' ? 'numeric' : '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  }).format(date);
}

/** Whole days between two instants, floored at zero. */
export function daysBetween(from: string, to: Date = new Date()): number {
  const start = new Date(from).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((to.getTime() - start) / 86_400_000));
}

interface OrderRow {
  order_number: string;
  email: string;
  phone: string;
  created_at: string;
  status: string;
}

async function findOrder(orderNumber: string): Promise<OrderRow | null> {
  return await queryOne<OrderRow>(
    'SELECT order_number, email, phone, created_at, status FROM orders WHERE order_number = ?',
    [orderNumber],
  );
}

/**
 * Files a request. The order must exist and the phone must be the one on the
 * order, so the queue cannot be filled with requests nobody can match to a sale.
 */
export async function requestReturn(input: ReturnInput): Promise<ReturnOutcome> {
  const orderNumber = input.orderNumber.trim().toUpperCase();
  const kind = input.kind.trim() as ReturnKind;
  const reason = input.reason.trim() as ReturnReason;
  const phone = normalizePhone(input.phone ?? '');

  if (!ORDER_NUMBER_PATTERN.test(orderNumber)) return { ok: false, code: 'invalid_order' };
  if (!phone) return { ok: false, code: 'invalid_phone' };
  if (!RETURN_KINDS.includes(kind)) return { ok: false, code: 'invalid_kind' };
  if (!RETURN_REASONS.includes(reason)) return { ok: false, code: 'invalid_reason' };

  const limit = await throttle(`return:${phone}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) return { ok: false, code: 'rate_limited' };

  await ensureReturnTable();

  const order = await findOrder(orderNumber);
  if (!order) return { ok: false, code: 'order_not_found' };
  if (normalizePhone(order.phone) !== phone) return { ok: false, code: 'phone_mismatch' };

  const open = await queryOne<ReturnRequest>(
    `SELECT * FROM return_requests
      WHERE order_number = ? AND status IN ('requested', 'approved', 'collected')
      ORDER BY id DESC LIMIT 1`,
    [orderNumber],
  );
  if (open) return { ok: false, code: 'duplicate', reference: open.reference };

  const age = daysBetween(order.created_at);
  const window = DEFECT_REASONS.includes(reason) ? DEFECT_WINDOW_DAYS : RETURN_WINDOW_DAYS;
  const withinWindow = age <= window;

  // A request older than the window plus a grace period is refused only when it is
  // also far outside the defect window; a late delivery can put a real request
  // outside the order-date window, so it is recorded and flagged instead.
  if (age > window + REVIEW_GRACE_DAYS) return { ok: false, code: 'failed' };

  let ref = reference();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const clash = await queryOne<{ id: number }>('SELECT id FROM return_requests WHERE reference = ?', [ref]);
    if (!clash) break;
    ref = reference();
  }

  await run(
    `INSERT INTO return_requests (reference, order_number, phone, kind, reason, items, note, status, within_window)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'requested', ?)`,
    [
      ref,
      orderNumber,
      phone,
      kind,
      reason,
      input.items?.trim().slice(0, 400) || null,
      input.note?.trim().slice(0, 800) || null,
      withinWindow ? 1 : 0,
    ],
  );

  await audit(
    order.email,
    'return.requested',
    'return_request',
    ref,
    `${orderNumber} · ${kind} · ${reason} · ${withinWindow ? 'in window' : 'outside window'}`,
  );

  return { ok: true, reference: ref, status: 'requested', withinWindow };
}

export interface ReturnLookup {
  ok: true;
  orderNumber: string;
  request: ReturnRequest | null;
}
export type ReturnLookupResult = ReturnLookup | { ok: false; code: ReturnFailure };

/** What a customer may see about their own request: order number and the phone on the order. */
export async function lookupReturnRequest(orderNumber: string, phone: string): Promise<ReturnLookupResult> {
  const number = orderNumber.trim().toUpperCase();
  const normalized = normalizePhone(phone ?? '');
  if (!ORDER_NUMBER_PATTERN.test(number)) return { ok: false, code: 'invalid_order' };
  if (!normalized) return { ok: false, code: 'invalid_phone' };

  await ensureReturnTable();

  const order = await findOrder(number);
  if (!order) return { ok: false, code: 'order_not_found' };
  if (normalizePhone(order.phone) !== normalized) return { ok: false, code: 'phone_mismatch' };

  const request = await queryOne<ReturnRequest>(
    'SELECT * FROM return_requests WHERE order_number = ? ORDER BY id DESC LIMIT 1',
    [number],
  );
  return { ok: true, orderNumber: number, request };
}

export async function listReturnRequests(limit = 100): Promise<ReturnRequest[]> {
  await ensureReturnTable();
  return await query<ReturnRequest>(
    `SELECT * FROM return_requests ORDER BY
       CASE status WHEN 'requested' THEN 0 WHEN 'approved' THEN 1 WHEN 'collected' THEN 2 ELSE 3 END,
       id DESC
     LIMIT ${Math.max(1, Math.min(500, limit))}`,
  );
}

export async function openReturnCount(): Promise<number> {
  await ensureReturnTable();
  const row = await queryOne<{ count: number }>(
    "SELECT COUNT(*) AS count FROM return_requests WHERE status IN ('requested', 'approved', 'collected')",
  );
  return Number(row?.count ?? 0);
}

/** Moves a request to the next status. Refuses a jump the flow does not allow. */
export async function updateReturnStatus(
  id: number,
  status: ReturnStatus,
  actorEmail: string,
): Promise<{ ok: boolean; status?: ReturnStatus }> {
  await ensureReturnTable();
  const current = await queryOne<ReturnRequest>('SELECT * FROM return_requests WHERE id = ?', [id]);
  if (!current) return { ok: false };
  if (!nextReturnStatuses(current.status).includes(status)) return { ok: false };

  await run('UPDATE return_requests SET status = ? WHERE id = ?', [status, id]);
  await audit(actorEmail, 'return.status', 'return_request', current.reference, `${current.status} → ${status}`);
  return { ok: true, status };
}
