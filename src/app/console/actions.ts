'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { audit, queryOne, run } from '@/lib/db';
import { nextStatuses, updateOrderStatus } from '@/lib/orders';
import type { OrderStatus } from '@/lib/types';

const HOME = '/الإدارة';
const ORDERS = '/الإدارة/الطلبات';
const PRODUCTS = '/الإدارة/المنتجات';
const STOCK = '/الإدارة/المخزون';

/** Percent-encodes each segment so Arabic route names survive the Location header. */
function href(path: string, params?: Record<string, string>): string {
  const encoded = path
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(segment) : segment))
    .join('/');
  if (!params) return encoded;
  const search = new URLSearchParams(params).toString();
  return search ? `${encoded}?${search}` : encoded;
}

/** Adds query parameters to a path that may already carry some (the stock sheet returns to ?low=1). */
function withParams(path: string, params: Record<string, string>): string {
  const [base, existing = ''] = path.split('?');
  const search = new URLSearchParams(existing);
  for (const [key, value] of Object.entries(params)) search.set(key, value);
  return `${href(base ?? path)}?${search.toString()}`;
}

function back(path: string, params?: Record<string, string>): never {
  redirect(params ? withParams(path, params) : href(path));
}

/** Only Arabic console paths are acceptable return targets, so a crafted form cannot send staff elsewhere. */
function returnPath(formData: FormData, fallback: string): string {
  const raw = String(formData.get('returnTo') ?? '');
  const path = decodeURIComponent(raw);
  return path.startsWith(HOME) && !path.startsWith('//') ? path : fallback;
}

/** Confirms an order, or moves it to the next state the store allows. Writes the real orders row. */
export async function changeOrderStatusAction(formData: FormData): Promise<void> {
  const staff = await requireStaff(ORDERS);
  const orderNumber = String(formData.get('orderNumber') ?? '').trim();
  const status = String(formData.get('status') ?? '') as OrderStatus;
  const detail = `${ORDERS}/${orderNumber}`;

  const order = await queryOne<{ status: OrderStatus }>('SELECT status FROM orders WHERE order_number = ?', [orderNumber]);
  if (!order) back(ORDERS, { error: 'هذا الطلب غير موجود في قاعدة البيانات.' });

  const allowed = await nextStatuses(order.status);
  if (!allowed.includes(status)) {
    back(detail, { error: 'هذه النقلة غير مسموحة من حالة الطلب الحالية. أعد تحميل الصفحة.' });
  }

  try {
    await updateOrderStatus(staff.email, orderNumber, status);
  } catch (error) {
    back(detail, { error: error instanceof Error ? error.message : 'تعذّر تغيير الحالة.' });
  }

  revalidatePath(ORDERS);
  revalidatePath(detail);
  revalidatePath(HOME);
  back(detail, { saved: '1' });
}

/** Saves a sheet of stock counts. Only rows whose number changed are written, each with an audit line. */
export async function saveStockSheetAction(formData: FormData): Promise<void> {
  const staff = await requireStaff(STOCK);
  const back_ = returnPath(formData, STOCK);
  let changed = 0;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith('stock:')) continue;
    const id = Number(key.slice('stock:'.length));
    const next = Number(String(value).trim());
    if (!Number.isInteger(id) || id <= 0) continue;
    if (!Number.isFinite(next) || next < 0 || !Number.isInteger(next) || next > 100_000) {
      back(back_, { error: 'كمية المخزون يجب أن تكون رقمًا صحيحًا بين صفر و١٠٠٠٠٠.' });
    }
    const row = await queryOne<{ id: number; sku: string; stock: number }>(
      'SELECT id, sku, stock FROM variants WHERE id = ?',
      [id],
    );
    if (!row || row.stock === next) continue;
    await run('UPDATE variants SET stock = ? WHERE id = ?', [next, id]);
    await audit(staff.email, 'stock.updated', 'variant', row.sku, `${row.stock} -> ${next}`);
    changed += 1;
  }

  revalidatePath(STOCK);
  revalidatePath(PRODUCTS);
  revalidatePath(HOME);
  back(back_, { saved: String(changed) });
}

/** Edits the product itself: both names, both summaries, price, featured and published state. */
export async function updateProductAction(formData: FormData): Promise<void> {
  const staff = await requireStaff(PRODUCTS);
  const id = Number(formData.get('id'));
  const detail = `${PRODUCTS}/${id}`;
  const product = await queryOne<{ id: number; slug: string; price_cents: number; active: number; featured: number }>(
    'SELECT id, slug, price_cents, active, featured FROM products WHERE id = ?',
    [id],
  );
  if (!product) back(PRODUCTS, { error: 'هذا المنتج غير موجود.' });

  const nameAr = String(formData.get('nameAr') ?? '').trim();
  const nameEn = String(formData.get('nameEn') ?? '').trim();
  const summaryAr = String(formData.get('summaryAr') ?? '').trim();
  const summaryEn = String(formData.get('summaryEn') ?? '').trim();
  const priceEgp = Number(String(formData.get('priceEgp') ?? '').replace(/[^\d.]/g, ''));
  const active = formData.get('active') === 'on' ? 1 : 0;
  const featured = formData.get('featured') === 'on' ? 1 : 0;

  if (nameAr.length < 2 || nameEn.length < 2) {
    back(detail, { error: 'الاسم العربي والإنجليزي مطلوبان (حرفان على الأقل).' });
  }
  if (!summaryAr || !summaryEn) back(detail, { error: 'الوصف المختصر مطلوب بالعربية والإنجليزية.' });
  const priceCents = Math.round(priceEgp * 100);
  if (!Number.isFinite(priceCents) || priceCents <= 0) {
    back(detail, { error: 'السعر يجب أن يكون رقمًا أكبر من صفر.' });
  }
  if (priceCents > 50_000_000) {
    back(detail, { error: 'السعر أكبر من الحد المسموح (٥٠٠٠٠٠ جنيه للقطعة). راجع الرقم.' });
  }

  await run(
    'UPDATE products SET name_ar = ?, name_en = ?, summary_ar = ?, summary_en = ?, price_cents = ?, active = ?, featured = ? WHERE id = ?',
    [nameAr, nameEn, summaryAr, summaryEn, priceCents, active, featured, id],
  );
  await audit(
    staff.email,
    'product.updated',
    'product',
    product.slug,
    `price ${product.price_cents} -> ${priceCents}, active ${product.active} -> ${active}, featured ${product.featured} -> ${featured}`,
  );

  revalidatePath(PRODUCTS);
  revalidatePath(detail);
  revalidatePath('/المجموعات');
  revalidatePath(HOME);
  back(detail, { saved: '1' });
}

/** Publishes or archives a product without touching anything else. */
export async function toggleProductAction(formData: FormData): Promise<void> {
  const staff = await requireStaff(PRODUCTS);
  const id = Number(formData.get('id'));
  const product = await queryOne<{ id: number; slug: string; active: number }>(
    'SELECT id, slug, active FROM products WHERE id = ?',
    [id],
  );
  if (!product) back(PRODUCTS, { error: 'هذا المنتج غير موجود.' });

  const next = product.active ? 0 : 1;
  await run('UPDATE products SET active = ? WHERE id = ?', [next, id]);
  await audit(staff.email, 'product.toggle', 'product', product.slug, next ? 'published' : 'archived');

  revalidatePath(PRODUCTS);
  revalidatePath('/المجموعات');
  revalidatePath(HOME);
  back(PRODUCTS, { saved: '1' });
}
