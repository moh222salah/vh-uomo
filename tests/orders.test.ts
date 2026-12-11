import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';


process.env.SEED_DEMO = 'true';
process.env.SEED_OWNER_PASSWORD = 'OwnerPass1';

describe('order placement', () => {
  beforeAll(async () => {
    await getDb();
    const { ensureSeed } = await import('@/lib/seed');
    await ensureSeed();
  });

  it('creates an order, decrements stock and empties the cart', async () => {
    const { queryOne, run } = await import('@/lib/db');
    const { addItem, readCart } = await import('@/lib/cart');
    const { placeOrder, getOrder } = await import('@/lib/orders');

    const variant = await queryOne<{ id: number; stock: number }>(
      "SELECT v.id, v.stock FROM variants v JOIN products p ON p.id = v.product_id WHERE p.slug = 'ashraf-two-piece-suit' AND v.stock > 3 LIMIT 1",
    );
    expect(variant).not.toBeNull();
    const stockBefore = Number(variant?.stock);

    const token = 'test-cart-token';
    await addItem(token, Number(variant?.id), 2);
    expect(await readCart(token)).toHaveLength(1);

    const placed = await placeOrder(token, {
      email: 'client@example.com', name: 'Demo Client', phone: '+201000000002',
      line1: '12 Abdel Khalek Tharwat', line2: '', city: 'Downtown', governorate: 'Cairo',
      notes: '', paymentMethod: 'cod',
    }, null);

    expect(placed.orderNumber).toMatch(/^VH-\d{8}-[A-Z0-9]{4}$/);
    expect(await readCart(token)).toHaveLength(0);
    const after = await queryOne<{ stock: number }>('SELECT stock FROM variants WHERE id = ?', [Number(variant?.id)]);
    expect(Number(after?.stock)).toBe(stockBefore - 2);

    const record = await getOrder(placed.orderNumber);
    expect(record?.order.total_cents).toBe(placed.totals.totalCents);
    expect(record?.items).toHaveLength(1);
    await run('DELETE FROM order_items WHERE order_id = (SELECT id FROM orders WHERE order_number = ?)', [placed.orderNumber]);
    await run('DELETE FROM orders WHERE order_number = ?', [placed.orderNumber]);
  });

  it('restores stock exactly once when an order is cancelled', async () => {
    const { queryOne, run } = await import('@/lib/db');
    const { addItem } = await import('@/lib/cart');
    const { placeOrder, updateOrderStatus, OrderError } = await import('@/lib/orders');
    const variant = await queryOne<{ id: number; stock: number }>(
      "SELECT v.id, v.stock FROM variants v JOIN products p ON p.id = v.product_id WHERE p.slug = 'ashraf-two-piece-suit' AND v.stock > 2 LIMIT 1",
    );
    expect(variant).not.toBeNull();
    const before = Number(variant?.stock);
    const token = 'cancel-once-cart';
    await addItem(token, Number(variant?.id), 2);
    const placed = await placeOrder(token, {
      email: 'cancel@example.com', name: 'Cancel Client', phone: '+201000000003',
      line1: '12 Abdel Khalek Tharwat', line2: '', city: 'Downtown', governorate: 'Cairo',
      notes: '', paymentMethod: 'cod',
    }, null);

    await updateOrderStatus('staff@example.com', placed.orderNumber, 'cancelled');
    const afterCancel = await queryOne<{ stock: number }>('SELECT stock FROM variants WHERE id = ?', [Number(variant?.id)]);
    expect(Number(afterCancel?.stock)).toBe(before);

    await expect(updateOrderStatus('staff@example.com', placed.orderNumber, 'cancelled')).rejects.toThrow(OrderError);
    const afterRetry = await queryOne<{ stock: number }>('SELECT stock FROM variants WHERE id = ?', [Number(variant?.id)]);
    expect(Number(afterRetry?.stock)).toBe(before);

    await run('DELETE FROM order_items WHERE order_id = (SELECT id FROM orders WHERE order_number = ?)', [placed.orderNumber]);
    await run('DELETE FROM orders WHERE order_number = ?', [placed.orderNumber]);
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

    await expect(placeOrder('empty-token', customer, null)).rejects.toThrow(OrderError);

    const soldOut = await queryOne<{ id: number }>('SELECT id FROM variants WHERE stock = 0 LIMIT 1');
    await expect(addItem('other-token', Number(soldOut?.id), 1)).rejects.toThrow(CartError);
  });

  it('enforces the order status machine', async () => {
    const { nextStatuses } = await import('@/lib/orders');
    expect(await nextStatuses('pending')).toContain('confirmed');
    expect(await nextStatuses('delivered')).toEqual([]);
    expect(await nextStatuses('cancelled')).toEqual([]);
  });
});
