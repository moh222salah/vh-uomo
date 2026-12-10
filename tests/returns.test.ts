import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';

process.env.SEED_DEMO = 'true';
process.env.SEED_OWNER_PASSWORD = 'OwnerPass1';

const PHONE = '+201000000101';

let ORDER = '';

let orderSeq = 0;

/** Places a bare order row, which is all a return request needs to match against. */
async function makeOrder(phone = PHONE, ageDays = 2): Promise<string> {
  const { run } = await import('@/lib/db');
  orderSeq += 1;
  const number = `VH-2026120${orderSeq % 9}-A${String(100 + orderSeq).slice(-3)}`;
  await run(
    `INSERT INTO orders (order_number, email, name, phone, line1, city, governorate, payment_method,
                         shipping_method, subtotal_cents, discount_cents, shipping_cents, cod_fee_cents,
                         total_cents, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'cod', 'courier', 100000, 0, 0, 0, 100000, 'delivered', now() - (? || ' days')::interval)`,
    [number, `client${orderSeq}@example.com`, 'Demo Client', phone, '12 Abdel Khalek Tharwat', 'Downtown', 'Cairo', String(ageDays)],
  );
  return number;
}

describe('returns and exchanges', () => {
  beforeAll(async () => {
    await getDb();
    const { ensureSeed } = await import('@/lib/seed');
    await ensureSeed();
    await makeOrder(PHONE, 2).then((number) => { ORDER = number; });
    await import('@/lib/returns').then((module) => module.ensureReturnTable());
  });

  it('files a request for a real order and gives it a reference', async () => {
    const { requestReturn, lookupReturnRequest } = await import('@/lib/returns');
    const outcome = await requestReturn({
      orderNumber: ORDER, phone: '01000000101', kind: 'return', reason: 'size',
      items: 'Ashraf suit, size 50', note: 'Arrived on Tuesday',
    });

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.reference).toMatch(/^RET-\d{8}-[A-Z0-9]{4}$/);
    expect(outcome.status).toBe('requested');
    expect(outcome.withinWindow).toBe(true);

    const lookup = await lookupReturnRequest(ORDER, '01000000101');
    expect(lookup.ok).toBe(true);
    if (!lookup.ok) return;
    expect(lookup.request?.reference).toBe(outcome.reference);
    expect(lookup.request?.status).toBe('requested');
    expect(lookup.request?.items).toBe('Ashraf suit, size 50');
  });

  it('refuses a phone that is not on the order', async () => {
    const { requestReturn } = await import('@/lib/returns');
    const outcome = await requestReturn({ orderNumber: ORDER, phone: '01100000202', kind: 'return', reason: 'size' });
    expect(outcome).toEqual({ ok: false, code: 'phone_mismatch' });
  });

  it('refuses an order number it does not hold, and malformed input', async () => {
    const { requestReturn } = await import('@/lib/returns');
    expect(await requestReturn({ orderNumber: 'VH-20260101-ZZZZ', phone: PHONE, kind: 'return', reason: 'size' }))
      .toEqual({ ok: false, code: 'order_not_found' });
    expect(await requestReturn({ orderNumber: 'nonsense', phone: PHONE, kind: 'return', reason: 'size' }))
      .toEqual({ ok: false, code: 'invalid_order' });
    expect(await requestReturn({ orderNumber: ORDER, phone: '123', kind: 'return', reason: 'size' }))
      .toEqual({ ok: false, code: 'invalid_phone' });
    expect(await requestReturn({ orderNumber: ORDER, phone: PHONE, kind: 'gift', reason: 'size' }))
      .toEqual({ ok: false, code: 'invalid_kind' });
    expect(await requestReturn({ orderNumber: ORDER, phone: PHONE, kind: 'return', reason: 'because' }))
      .toEqual({ ok: false, code: 'invalid_reason' });
  });

  it('returns the open request instead of filing a second one', async () => {
    const { requestReturn } = await import('@/lib/returns');
    const again = await requestReturn({ orderNumber: ORDER, phone: PHONE, kind: 'exchange', reason: 'fit' });
    expect(again.ok).toBe(false);
    if (again.ok) return;
    expect(again.code).toBe('duplicate');
    expect(again.reference).toMatch(/^RET-/);
  });

  it('flags a request outside the 14-day window but still records it', async () => {
    const { requestReturn } = await import('@/lib/returns');
    const old = await makeOrder('+201000000303', 20);

    const changeOfMind = await requestReturn({ orderNumber: old, phone: '01000000303', kind: 'return', reason: 'changed-mind' });
    expect(changeOfMind.ok).toBe(true);
    if (!changeOfMind.ok) return;
    expect(changeOfMind.withinWindow).toBe(false);

    const defective = await makeOrder('+201000000404', 20);
    const defect = await requestReturn({ orderNumber: defective, phone: '01000000404', kind: 'return', reason: 'quality' });
    expect(defect.ok).toBe(true);
    if (!defect.ok) return;
    expect(defect.withinWindow).toBe(true);
  });

  it('moves a request only along the recorded flow', async () => {
    const { listReturnRequests, updateReturnStatus } = await import('@/lib/returns');
    const rows = await listReturnRequests(50);
    const request = rows.find((row) => row.order_number === ORDER);
    expect(request).toBeDefined();
    if (!request) return;

    expect(await updateReturnStatus(request.id, 'refunded', 'staff@example.com')).toEqual({ ok: false });
    expect(await updateReturnStatus(request.id, 'approved', 'staff@example.com')).toEqual({ ok: true, status: 'approved' });
    expect(await updateReturnStatus(request.id, 'collected', 'staff@example.com')).toEqual({ ok: true, status: 'collected' });
    expect(await updateReturnStatus(request.id, 'refunded', 'staff@example.com')).toEqual({ ok: true, status: 'refunded' });
    expect(await updateReturnStatus(request.id, 'requested', 'staff@example.com')).toEqual({ ok: false });
  });

  it('keeps the page copy in step with the windows in the module', async () => {
    const { RETURNS_COPY } = await import('@/lib/returns-copy');
    expect(RETURNS_COPY.ar.windows[0]?.period).toContain('١٤');
    expect(RETURNS_COPY.en.windows[0]?.period).toContain('14');
    expect(RETURNS_COPY.ar.windows[1]?.period).toContain('٣٠');
    expect(RETURNS_COPY.en.windows[1]?.period).toContain('30');
  });
});
