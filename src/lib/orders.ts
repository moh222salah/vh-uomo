import { audit, query, queryOne, run, transaction } from './db';
import { computeTotals } from './pricing';
import type { CheckoutInput } from './validation';
import type { MembershipTier, Order, OrderStatus, Totals, User } from './types';

export class OrderError extends Error {}

export interface PlacedOrder {
  orderNumber: string;
  totals: Totals;
}

interface CartRow {
  variantId: number;
  qty: number;
  stock: number;
  unitPriceCents: number;
  madeToMeasure: number;
  productSlug: string;
  nameEn: string;
  nameAr: string;
  size: string;
  colorEn: string;
  colorAr: string;
}

function orderNumber(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VH-${stamp}-${suffix}`;
}

/** Creates the order, decrements stock and empties the cart in one transaction. */
export async function placeOrder(token: string, customer: CheckoutInput, user: User | null): Promise<PlacedOrder> {
  return await transaction(async () => {
    const lines = await query<CartRow>(
      `SELECT ci.variant_id AS "variantId", ci.qty AS qty, v.stock AS stock,
              p.price_cents AS "unitPriceCents", p.made_to_measure AS "madeToMeasure",
              p.slug AS "productSlug", p.name_en AS "nameEn", p.name_ar AS "nameAr",
              v.size AS size, v.color_en AS "colorEn", v.color_ar AS "colorAr"
         FROM cart_items ci
         JOIN variants v ON v.id = ci.variant_id
         JOIN products p ON p.id = v.product_id
        WHERE ci.cart_token = ?`,
      [token],
    );

    if (lines.length === 0) throw new OrderError('Your cart is empty.');

    for (const line of lines) {
      if (line.qty > line.stock) {
        throw new OrderError(`${line.nameEn} (${line.size}) has only ${line.stock} left. Update the cart to continue.`);
      }
    }

    const tier: MembershipTier = user?.membership_tier ?? 'none';
    const totals = computeTotals({
      lines: lines.map((line) => ({
        unitPriceCents: line.unitPriceCents,
        qty: line.qty,
        eligibleForDiscount: line.madeToMeasure === 0,
      })),
      tier,
      governorate: customer.governorate,
      paymentMethod: customer.paymentMethod,
    });

    let number = orderNumber();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const clash = await queryOne<{ id: number }>('SELECT id FROM orders WHERE order_number = ?', [number]);
      if (!clash) break;
      number = orderNumber();
    }

    const inserted = await run(
      `INSERT INTO orders (order_number, user_id, email, name, phone, line1, line2, city, governorate, notes,
                           payment_method, shipping_method, subtotal_cents, discount_cents, shipping_cents,
                           cod_fee_cents, total_cents, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending') RETURNING id`,
      [
        number, user?.id ?? null, customer.email, customer.name, customer.phone, customer.line1,
        customer.line2 || null, customer.city, customer.governorate, customer.notes || null,
        customer.paymentMethod, customer.paymentMethod === 'atelier' ? 'atelier_collection' : 'courier',
        totals.subtotalCents, totals.discountCents, totals.shippingCents, totals.codFeeCents, totals.totalCents,
      ],
    );
    const orderId = inserted.lastInsertRowid;

    for (const line of lines) {
      await run(
        `INSERT INTO order_items (order_id, variant_id, product_slug, name_en, name_ar, size, color_en, color_ar,
                                  unit_price_cents, qty, line_total_cents)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId, line.variantId, line.productSlug, line.nameEn, line.nameAr, line.size,
          line.colorEn, line.colorAr, line.unitPriceCents, line.qty, line.unitPriceCents * line.qty,
        ],
      );
      await run('UPDATE variants SET stock = stock - ? WHERE id = ?', [line.qty, line.variantId]);
    }

    await run('DELETE FROM cart_items WHERE cart_token = ?', [token]);
    await audit(customer.email, 'order.created', 'order', number, `${lines.length} lines, total ${totals.totalCents}`);
    return { orderNumber: number, totals };
  });
}

export async function getOrder(orderNumber: string): Promise<{ order: Order; items: Array<Record<string, unknown>> } | null> {
  const order = await queryOne<Order>('SELECT * FROM orders WHERE order_number = ?', [orderNumber]);
  if (!order) return null;
  const items = await query<Record<string, unknown>>('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [order.id]);
  return { order, items };
}

/** By ownership only: e-mail addresses are not verified, so they never grant access. */
export async function listOrdersForUser(userId: number): Promise<Order[]> {
  return await query<Order>('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [userId]);
}

export async function listOrders(limit = 100): Promise<Order[]> {
  return await query<Order>(`SELECT * FROM orders ORDER BY id DESC LIMIT ${Math.max(1, Math.min(500, limit))}`);
}

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_atelier', 'shipped', 'cancelled'],
  in_atelier: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export async function nextStatuses(status: OrderStatus): Promise<OrderStatus[]> {
  return TRANSITIONS[status] ?? [];
}

export async function updateOrderStatus(actorEmail: string, orderNumber: string, status: OrderStatus): Promise<void> {
  await transaction(async () => {
    // Lock the order before validating its transition so concurrent cancellations cannot restore stock twice.
    const order = await queryOne<Order>('SELECT * FROM orders WHERE order_number = ? FOR UPDATE', [orderNumber]);
    if (!order) throw new OrderError('Order not found.');
    if (!(await nextStatuses(order.status)).includes(status)) {
      throw new OrderError(`An order cannot move from ${order.status} to ${status}.`);
    }

    await run('UPDATE orders SET status = ? WHERE id = ?', [status, order.id]);
    if (status === 'cancelled') {
      const items = await query<{ variant_id: number; qty: number }>(
        'SELECT variant_id, qty FROM order_items WHERE order_id = ? ORDER BY id',
        [order.id],
      );
      for (const item of items) {
        await run('UPDATE variants SET stock = stock + ? WHERE id = ?', [item.qty, item.variant_id]);
      }
    }
    await audit(actorEmail, 'order.status', 'order', orderNumber, `${order.status} -> ${status}`);
  });
}

export async function ordersSummary(): Promise<{ pending: number; confirmed: number; shipped: number; delivered: number; revenueCents: number }> {
  const row = await queryOne<{ pending: number; confirmed: number; shipped: number; delivered: number; revenueCents: number }>(
    `SELECT SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status IN ('confirmed', 'in_atelier') THEN 1 ELSE 0 END) AS confirmed,
            SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
            SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
            COALESCE(SUM(CASE WHEN status IN ('confirmed', 'in_atelier', 'shipped', 'delivered') THEN total_cents ELSE 0 END), 0) AS "revenueCents"
       FROM orders`,
  );
  return {
    pending: Number(row?.pending ?? 0),
    confirmed: Number(row?.confirmed ?? 0),
    shipped: Number(row?.shipped ?? 0),
    delivered: Number(row?.delivered ?? 0),
    revenueCents: Number(row?.revenueCents ?? 0),
  };
}

export async function ordersCsv(): Promise<string> {
  const rows = await query<Order>('SELECT * FROM orders ORDER BY id DESC');
  const header = [
    'order_number', 'created_at', 'status', 'name', 'email', 'phone', 'governorate', 'city',
    'payment_method', 'subtotal_egp', 'discount_egp', 'shipping_egp', 'total_egp',
  ];
  const lines = rows.map((order) => [
    order.order_number, order.created_at, order.status, order.name, order.email, order.phone,
    order.governorate, order.city, order.payment_method,
    (order.subtotal_cents / 100).toFixed(2), (order.discount_cents / 100).toFixed(2),
    (order.shipping_cents / 100).toFixed(2), (order.total_cents / 100).toFixed(2),
  ]);
  return [header, ...lines].map((line) => line.map((cell) => `"${String(cell).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`).join(',')).join('\n');
}

/** Orders with their line items in one round trip, for the console and the WhatsApp links. */
export async function listOrdersWithItems(limit = 100): Promise<Array<{ order: Order; items: Array<Record<string, unknown>> }>> {
  const orders = await listOrders(limit);
  if (orders.length === 0) return [];
  const ids = orders.map((order) => order.id);
  const items = await query<Record<string, unknown>>('SELECT * FROM order_items WHERE order_id = ANY(?) ORDER BY id', [ids]);
  const byOrder = new Map<number, Array<Record<string, unknown>>>();
  for (const item of items) {
    const key = Number(item.order_id);
    const list = byOrder.get(key) ?? [];
    list.push(item);
    byOrder.set(key, list);
  }
  return orders.map((order) => ({ order, items: byOrder.get(order.id) ?? [] }));
}
