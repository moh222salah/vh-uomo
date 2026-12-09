import { beforeAll, describe, expect, it } from 'vitest';

process.env.DATABASE_PATH = ':memory:';
process.env.SEED_DEMO = 'true';
process.env.SEED_OWNER_PASSWORD = 'OwnerPass1';

describe('order placement', () => {
  beforeAll(async () => {
    const { ensureSeed } = await import('@/lib/seed');
    ensureSeed();
  });

  it('creates an order, decrements stock and empties the cart', async () => {
    const { queryOne, run } = await import('@/lib/db');
    const { addItem, readCart } = await import('@/lib/cart');
    const { placeOrder, getOrder } = await import('@/lib/orders');

    const variant = queryOne<{ id: number; stock: number }>(
      "SELECT v.id, v.stock FROM variants v JOIN products p ON p.id = v.product_id WHERE p.slug = 'ashraf-two-piece-suit' AND v.stock > 3 LIMIT 1",
    );
    expect(variant).not.toBeNull();
    const stockBefore = Number(variant?.stock);

    const token = 'test-cart-token';
    addItem(token, Number(variant?.id), 2);
    expect(readCart(token)).toHaveLength(1);

    const placed = placeOrder(token, {
      email: 'client@example.com', name: 'Demo Client', phone: '+201000000002',
      line1: '12 Abdel Khalek Tharwat', line2: '', city: 'Downtown', governorate: 'Cairo',
      notes: '', paymentMethod: 'cod',
    }, null);

    expect(placed.orderNumber).toMatch(/^VH-\d{8}-[A-Z0-9]{4}$/);
    expect(readCart(token)).toHaveLength(0);
    const after = queryOne<{ stock: number }>('SELECT stock FROM variants WHERE id = ?', [Number(variant?.id)]);
    expect(Number(after?.stock)).toBe(stockBefore - 2);

    const record = getOrder(placed.orderNumber);
    expect(record?.order.total_cents).toBe(placed.totals.totalCents);
    expect(record?.items).toHaveLength(1);
    run('DELETE FROM order_items WHERE order_id = (SELECT id FROM orders WHERE order_number = ?)', [placed.orderNumber]);
    run('DELETE FROM orders WHERE order_number = ?', [placed.orderNumber]);
  });

  it('refuses an empty cart and an over-stock quantity', async () => {
    const { addItem, CartError } = await import('@/lib/cart');
    const { placeOrder, OrderError } = await import('@/lib/orders');
    const { queryOne } = await import('@/lib/db');

    const customer = {
      email: 'client@example.com', name: 'Demo Client', phone: '+201000000002',
      line1: '12 Abdel Khalek Tharwat', line2: '', city: 'Downtown', governorate: 'Cairo',
      notes: '', paymentMethod: 'bank_transfer' as const,
    };

    expect(() => placeOrder('empty-token', customer, null)).toThrow(OrderError);

    const soldOut = queryOne<{ id: number }>('SELECT id FROM variants WHERE stock = 0 LIMIT 1');
    expect(() => addItem('other-token', Number(soldOut?.id), 1)).toThrow(CartError);
  });

  it('enforces the order status machine', async () => {
    const { nextStatuses } = await import('@/lib/orders');
    expect(nextStatuses('pending')).toContain('confirmed');
    expect(nextStatuses('delivered')).toEqual([]);
    expect(nextStatuses('cancelled')).toEqual([]);
  });
});
