'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireCan } from '@/lib/auth';
import { audit, query, queryOne, run, transaction } from '@/lib/db';
import { nextStatuses, updateOrderStatus } from '@/lib/orders';
import type { OrderStatus } from '@/lib/types';
import { getLocale } from '@/lib/i18n';

async function tr(en: string, ar: string): Promise<string> {
  return (await getLocale()) === 'ar' ? ar : en;
}

const HOME = '/الإدارة';
const ORDERS = '/الإدارة/الطلبات';
const PRODUCTS = '/الإدارة/المنتجات';
const FABRICS = '/الإدارة/الخامات';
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
  const staff = await requireCan('orders', ORDERS);
  const orderNumber = String(formData.get('orderNumber') ?? '').trim();
  const status = String(formData.get('status') ?? '') as OrderStatus;
  const detail = `${ORDERS}/${orderNumber}`;

  const order = await queryOne<{ status: OrderStatus }>('SELECT status FROM orders WHERE order_number = ?', [orderNumber]);
  if (!order) back(ORDERS, { error: await tr('This order does not exist in the database.', 'هذا الطلب غير موجود في قاعدة البيانات.') });

  const allowed = await nextStatuses(order.status);
  if (!allowed.includes(status)) {
    back(detail, { error: await tr('This transition is not allowed from the current order status. Reload the page.', 'هذه النقلة غير مسموحة من حالة الطلب الحالية. أعد تحميل الصفحة.') });
  }

  try {
    await updateOrderStatus(staff.email, orderNumber, status);
  } catch (error) {
    back(detail, { error: error instanceof Error ? error.message : await tr('Could not change the status.', 'تعذّر تغيير الحالة.') });
  }

  revalidatePath(ORDERS);
  revalidatePath(detail);
  revalidatePath(HOME);
  back(detail, { saved: '1' });
}

/** Saves a sheet of stock counts. Only rows whose number changed are written, each with an audit line. */
export async function saveStockSheetAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog', STOCK);
  const back_ = returnPath(formData, STOCK);
  const updates = new Map<number, number>();

  // Validate the complete sheet before the first write; reject duplicate/conflicting row values.
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith('stock:')) continue;
    const id = Number(key.slice('stock:'.length));
    const next = Number(String(value).trim());
    if (!Number.isSafeInteger(id) || id <= 0) continue;
    if (!Number.isSafeInteger(next) || next < 0 || next > 100_000) {
      back(back_, { error: await tr('Stock quantity must be a whole number between 0 and 100,000.', 'كمية المخزون يجب أن تكون رقمًا صحيحًا بين صفر و١٠٠٠٠٠.') });
    }
    if (updates.has(id) && updates.get(id) !== next) {
      back(back_, { error: await tr('Two different values exist for the same stock row. Reload the page.', 'توجد قيمتان مختلفتان لنفس صف المخزون. أعد تحميل الصفحة.') });
    }
    updates.set(id, next);
  }

  const changed = await transaction(async () => {
    let count = 0;
    for (const [id, next] of updates) {
      const row = await queryOne<{ id: number; sku: string; stock: number }>(
        'SELECT id, sku, stock FROM variants WHERE id = ? FOR UPDATE',
        [id],
      );
      if (!row || row.stock === next) continue;
      await run('UPDATE variants SET stock = ? WHERE id = ?', [next, id]);
      await audit(staff.email, 'stock.updated', 'variant', row.sku, `${row.stock} -> ${next}`);
      count += 1;
    }
    return count;
  });

  revalidatePath(STOCK);
  revalidatePath(PRODUCTS);
  revalidatePath(HOME);
  back(back_, { saved: String(changed) });
}

/** Adds a bilingual fabric record for product authoring and provenance. */
export async function createFabricAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog', FABRICS);
  const slug = String(formData.get('slug') ?? '').trim().toLowerCase();
  const nameAr = String(formData.get('nameAr') ?? '').trim();
  const nameEn = String(formData.get('nameEn') ?? '').trim();
  const mill = String(formData.get('mill') ?? '').trim();
  const composition = String(formData.get('composition') ?? '').trim();
  const weight = Number(formData.get('weightGsm') ?? 0);
  const season = String(formData.get('season') ?? '').trim();
  const noteAr = String(formData.get('noteAr') ?? '').trim();
  const noteEn = String(formData.get('noteEn') ?? '').trim();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) back(FABRICS, { error: await tr('Fabric slug must be lowercase English letters, digits and hyphens only.', 'رابط الخامة يجب أن يكون أحرفًا إنجليزية صغيرة وأرقامًا وشرطات فقط.') });
  if (nameAr.length < 2 || nameEn.length < 2 || nameAr.length > 100 || nameEn.length > 100) back(FABRICS, { error: await tr('Fabric name is required in both languages.', 'اسم الخامة مطلوب باللغتين.') });
  if (mill.length < 2 || mill.length > 120) back(FABRICS, { error: await tr('Mill or supplier name is required.', 'اسم المصنع أو المورد مطلوب.') });
  if (composition.length < 2 || composition.length > 240) back(FABRICS, { error: await tr('Fabric composition is required (2–240 characters).', 'تركيب الخامة مطلوب (2–240 حرفًا).') });
  if (!Number.isSafeInteger(weight) || weight < 80 || weight > 600) back(FABRICS, { error: await tr('Fabric weight must be between 80 and 600 GSM.', 'وزن الخامة يجب أن يكون بين 80 و600 GSM.') });
  if (season.length < 2 || season.length > 60) back(FABRICS, { error: await tr('Enter the season or range of use.', 'أدخل الموسم أو نطاق الاستخدام.') });
  if (noteAr.length < 10 || noteEn.length < 10 || noteAr.length > 1000 || noteEn.length > 1000) back(FABRICS, { error: await tr('Fabric notes are required in both languages (10–1000 characters).', 'ملاحظات الخامة مطلوبة باللغتين (10–1000 حرف).') });

  try {
    await transaction(async () => {
      await query('LOCK TABLE fabrics IN SHARE ROW EXCLUSIVE MODE');
      const existing = await queryOne<{ slug: string }>('SELECT slug FROM fabrics WHERE slug = ?', [slug]);
      if (existing) throw new Error('DUPLICATE_FABRIC');
      await run(
        `INSERT INTO fabrics (slug, name_en, name_ar, mill, composition, weight_gsm, season, note_en, note_ar)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [slug, nameEn, nameAr, mill, composition, weight, season, noteEn, noteAr],
      );
      await audit(staff.email, 'fabric.created', 'fabric', slug, `${nameEn} · ${composition} · ${weight} GSM`);
    });
  } catch (error) {
    back(FABRICS, { error: error instanceof Error && error.message === 'DUPLICATE_FABRIC' ? await tr('This fabric slug is already in use.', 'رابط الخامة مستخدم بالفعل.') : await tr('Could not save the fabric. Check the data and try again.', 'تعذّر حفظ الخامة. راجع البيانات وحاول مرة أخرى.') });
  }
  revalidatePath(FABRICS);
  revalidatePath(PRODUCTS);
  back(FABRICS, { saved: '1' });
}

/** Creates a bilingual product and its first size variants in one transaction. New products stay unpublished until staff review. */
export async function createProductAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog', PRODUCTS);
  const slug = String(formData.get('slug') ?? '').trim().toLowerCase();
  const collectionSlug = String(formData.get('collectionSlug') ?? '').trim();
  const fabricSlug = String(formData.get('fabricSlug') ?? '').trim() || null;
  const nameAr = String(formData.get('nameAr') ?? '').trim();
  const nameEn = String(formData.get('nameEn') ?? '').trim();
  const summaryAr = String(formData.get('summaryAr') ?? '').trim();
  const summaryEn = String(formData.get('summaryEn') ?? '').trim();
  const storyAr = String(formData.get('storyAr') ?? '').trim();
  const storyEn = String(formData.get('storyEn') ?? '').trim();
  const priceEgp = Number(String(formData.get('priceEgp') ?? '').trim());
  const madeToMeasure = formData.get('madeToMeasure') === 'on' ? 1 : 0;
  const sizes = [...new Set(formData.getAll('sizes').map((value) => String(value).trim().toUpperCase()))];
  const allowedSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '48', '50', '52', '54', '56', '58', '60'];
  const colorEn = String(formData.get('colorEn') ?? '').trim();
  const colorAr = String(formData.get('colorAr') ?? '').trim();
  const colorHex = String(formData.get('colorHex') ?? '').trim();
  const initialStock = Number(formData.get('initialStock') ?? 0);
  const detail = PRODUCTS;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) back(detail, { error: await tr('Product slug must be lowercase English letters, digits and hyphens only.', 'رابط المنتج يجب أن يكون أحرفًا إنجليزية صغيرة وأرقامًا وشرطات فقط.') });
  if (nameAr.length < 2 || nameEn.length < 2 || nameAr.length > 160 || nameEn.length > 160) back(detail, { error: await tr('Product name is required in Arabic and English.', 'اسم المنتج مطلوب بالعربية والإنجليزية.') });
  if (summaryAr.length < 10 || summaryEn.length < 10 || summaryAr.length > 1000 || summaryEn.length > 1000) back(detail, { error: await tr('Short description is required in both languages (10–1000 characters).', 'الوصف المختصر مطلوب باللغتين (10–1000 حرف).') });
  if (storyAr.length < 20 || storyEn.length < 20 || storyAr.length > 5000 || storyEn.length > 5000) back(detail, { error: await tr('Product story is required in both languages (20–5000 characters).', 'قصة المنتج مطلوبة باللغتين (20–5000 حرف).') });
  if (!Number.isFinite(priceEgp) || priceEgp <= 0 || priceEgp > 500000) back(detail, { error: await tr('Price must be between 1 and 500,000 EGP.', 'السعر يجب أن يكون بين جنيه واحد و500000 جنيه.') });
  if (sizes.length === 0 || sizes.length > 13 || sizes.some((size) => !allowedSizes.includes(size))) back(detail, { error: await tr('Choose at least one of the available sizes.', 'اختر مقاسًا واحدًا على الأقل من المقاسات المتاحة.') });
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,38}$/.test(colorEn) || colorAr.length < 2 || colorAr.length > 40 || !/^#[0-9a-fA-F]{6}$/.test(colorHex)) back(detail, { error: await tr('Enter the colour name in Arabic and English and a valid HEX code.', 'أدخل اسم اللون بالعربية والإنجليزية وكود HEX صحيحًا.') });
  if (!Number.isSafeInteger(initialStock) || initialStock < 0 || initialStock > 100000) back(detail, { error: await tr('Initial stock must be between 0 and 100,000.', 'المخزون الابتدائي يجب أن يكون بين صفر و100000.') });

  const priceCents = Math.round(priceEgp * 100);
  let productId: number;
  try {
    productId = await transaction(async () => {
      await query('LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE');
      const duplicate = await queryOne<{ id: number }>('SELECT id FROM products WHERE slug = ?', [slug]);
      if (duplicate) throw new Error('DUPLICATE_PRODUCT_SLUG');
      const collection = await queryOne<{ slug: string }>('SELECT slug FROM collections WHERE slug = ?', [collectionSlug]);
      if (!collection) throw new Error('INVALID_COLLECTION');
      if (fabricSlug && !await queryOne<{ slug: string }>('SELECT slug FROM fabrics WHERE slug = ?', [fabricSlug])) {
        throw new Error('INVALID_FABRIC');
      }

      const product = await run(
        `INSERT INTO products
          (slug, collection_slug, fabric_slug, name_en, name_ar, summary_en, summary_ar, story_en, story_ar,
           price_cents, made_to_measure, featured, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0) RETURNING id`,
        [slug, collectionSlug, fabricSlug, nameEn, nameAr, summaryEn, summaryAr, storyEn, storyAr, priceCents, madeToMeasure],
      );
      for (const size of sizes) {
        const sku = `VH-${slug.toUpperCase()}-${size}-${colorEn.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`;
        await run(
          'INSERT INTO variants (product_id, size, color_en, color_ar, color_hex, sku, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [product.lastInsertRowid, size, colorEn, colorAr, colorHex.toUpperCase(), sku, initialStock],
        );
      }
      await audit(staff.email, 'product.created', 'product', product.lastInsertRowid, `${slug} · ${sizes.length} sizes · unpublished`);
      return product.lastInsertRowid;
    });
  } catch (error) {
    const message = error instanceof Error && error.message === 'DUPLICATE_PRODUCT_SLUG'
      ? await tr('This product slug is already in use.', 'رابط المنتج مستخدم بالفعل.') : error instanceof Error && error.message === 'INVALID_COLLECTION'
        ? await tr('The selected collection does not exist.', 'المجموعة المختارة غير موجودة.') : error instanceof Error && error.message === 'INVALID_FABRIC'
          ? await tr('The selected fabric does not exist.', 'الخامة المختارة غير موجودة.') : await tr('Could not create the product. Check the data and try again.', 'تعذّر إنشاء المنتج. راجع البيانات وحاول مرة أخرى.');
    back(detail, { error: message });
  }
  revalidatePath(PRODUCTS);
  revalidatePath('/');
  back(`${PRODUCTS}/${productId}`, { saved: 'created' });
}

/** Edits the product itself: both names, both summaries, price, featured and published state. */
export async function updateProductAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog', PRODUCTS);
  const id = Number(formData.get('id'));
  const detail = `${PRODUCTS}/${id}`;
  const product = await queryOne<{ id: number; slug: string; price_cents: number; active: number; featured: number }>(
    'SELECT id, slug, price_cents, active, featured FROM products WHERE id = ?',
    [id],
  );
  if (!product) back(PRODUCTS, { error: await tr('This product does not exist.', 'هذا المنتج غير موجود.') });

  const nameAr = String(formData.get('nameAr') ?? '').trim();
  const nameEn = String(formData.get('nameEn') ?? '').trim();
  const summaryAr = String(formData.get('summaryAr') ?? '').trim();
  const summaryEn = String(formData.get('summaryEn') ?? '').trim();
  const priceEgp = Number(String(formData.get('priceEgp') ?? '').replace(/[^\d.]/g, ''));
  const active = formData.get('active') === 'on' ? 1 : 0;
  const featured = formData.get('featured') === 'on' ? 1 : 0;

  if (nameAr.length < 2 || nameEn.length < 2) {
    back(detail, { error: await tr('Arabic and English names are required (at least 2 characters).', 'الاسم العربي والإنجليزي مطلوبان (حرفان على الأقل).') });
  }
  if (!summaryAr || !summaryEn) back(detail, { error: await tr('Short description is required in Arabic and English.', 'الوصف المختصر مطلوب بالعربية والإنجليزية.') });
  const priceCents = Math.round(priceEgp * 100);
  if (!Number.isFinite(priceCents) || priceCents <= 0) {
    back(detail, { error: await tr('Price must be a number greater than zero.', 'السعر يجب أن يكون رقمًا أكبر من صفر.') });
  }
  if (priceCents > 50_000_000) {
    back(detail, { error: await tr('Price exceeds the allowed limit (500,000 EGP per piece). Check the number.', 'السعر أكبر من الحد المسموح (٥٠٠٠٠٠ جنيه للقطعة). راجع الرقم.') });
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
  const staff = await requireCan('catalog', PRODUCTS);
  const id = Number(formData.get('id'));
  const product = await queryOne<{ id: number; slug: string; active: number }>(
    'SELECT id, slug, active FROM products WHERE id = ?',
    [id],
  );
  if (!product) back(PRODUCTS, { error: await tr('This product does not exist.', 'هذا المنتج غير موجود.') });

  const next = product.active ? 0 : 1;
  await run('UPDATE products SET active = ? WHERE id = ?', [next, id]);
  await audit(staff.email, 'product.toggle', 'product', product.slug, next ? 'published' : 'archived');

  revalidatePath(PRODUCTS);
  revalidatePath('/المجموعات');
  revalidatePath(HOME);
  back(PRODUCTS, { saved: '1' });
}
