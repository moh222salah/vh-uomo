import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query, queryOne } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { saveStockSheetAction, updateProductAction } from '../../actions';
import { Notice, PageHead, count } from '../../_ui';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface VariantRow {
  id: number;
  sku: string;
  size: string;
  color_ar: string;
  stock: number;
}

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const { id } = await params;
  const notices = await searchParams;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await queryOne<Product & { collection_ar: string | null }>(
    `SELECT p.*, c.name_ar AS collection_ar
       FROM products p LEFT JOIN collections c ON c.slug = p.collection_slug
      WHERE p.id = ?`,
    [productId],
  );
  if (!product) notFound();

  const variants = await query<VariantRow>(
    'SELECT id, sku, size, color_ar, stock FROM variants WHERE product_id = ? ORDER BY size, color_ar',
    [productId],
  );
  const units = variants.reduce((sum, variant) => sum + variant.stock, 0);

  return (
    <div>
      <p className="text-[11px] text-ink/45">
        <Link href="/الإدارة/المنتجات" className="hover:text-brass">المنتجات</Link>
        <span className="mx-2 text-ink/25">/</span>
        {product.name_ar}
      </p>

      <PageHead
        title={product.name_ar}
        en={product.name_en}
        note={`${product.collection_ar ?? 'بدون مجموعة'} · ${count(variants.length)} مقاس/لون · ${count(units)} وحدة في المخزون · ${formatMoney(product.price_cents, 'ar')}`}
      />
      <Notice saved={notices.saved} error={notices.error} />

      <form action={updateProductAction} className="mt-6 space-y-4">
        <input type="hidden" name="id" value={product.id} />
        <div>
          <label className="label" htmlFor="nameAr">الاسم بالعربية</label>
          <input id="nameAr" name="nameAr" defaultValue={product.name_ar} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="nameEn">الاسم بالإنجليزية</label>
          <input id="nameEn" name="nameEn" defaultValue={product.name_en} className="field" dir="ltr" required />
        </div>
        <div>
          <label className="label" htmlFor="summaryAr">الوصف المختصر بالعربية</label>
          <textarea id="summaryAr" name="summaryAr" defaultValue={product.summary_ar} rows={3} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="summaryEn">الوصف المختصر بالإنجليزية</label>
          <textarea id="summaryEn" name="summaryEn" defaultValue={product.summary_en} rows={3} className="field" dir="ltr" required />
        </div>
        <div>
          <label className="label" htmlFor="priceEgp">السعر بالجنيه</label>
          <input
            id="priceEgp"
            name="priceEgp"
            type="number"
            min={1}
            step={1}
            defaultValue={Math.round(product.price_cents / 100)}
            className="field"
            required
          />
          <p className="mt-1 text-[10px] leading-relaxed text-ink/40">
            يُحفظ بالمليم؛ المتجر يعرضه بالجنيه شاملًا ضريبة القيمة المضافة.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={Boolean(product.active)} className="accent-brass" />
            منشور في المتجر
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={Boolean(product.featured)} className="accent-brass" />
            مميّز في الرئيسية
          </label>
        </div>
        <button type="submit" className="btn">حفظ المنتج</button>
      </form>

      <section className="mt-10">
        <h2 className="border-b border-stone pb-2 text-lg">المخزون</h2>
        <p className="mt-2 text-[11px] leading-relaxed text-ink/55">
          الكمية لكل مقاس ولون. الحفظ يكتب فقط الصفوف التي تغيّر رقمها.
        </p>
        <form action={saveStockSheetAction} className="mt-4">
          <input type="hidden" name="returnTo" value={`/الإدارة/المنتجات/${product.id}`} />
          <ul className="divide-y divide-stone border-y border-stone">
            {variants.map((variant) => (
              <li key={variant.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm">
                    {variant.size}
                    <span className="mx-1.5 text-ink/25">·</span>
                    <span className="text-ink/70">{variant.color_ar}</span>
                  </p>
                  <p className="font-mono text-[10px] text-ink/30" dir="ltr">{variant.sku}</p>
                </div>
                <input
                  type="number"
                  name={`stock:${variant.id}`}
                  min={0}
                  step={1}
                  defaultValue={variant.stock}
                  className={`field w-[74px] shrink-0 text-center ${variant.stock <= 2 ? 'border-clay/60' : ''}`}
                  aria-label={`الكمية لمقاس ${variant.size} لون ${variant.color_ar}`}
                />
              </li>
            ))}
          </ul>
          <button type="submit" className="btn mt-4">حفظ المخزون</button>
        </form>
      </section>
    </div>
  );
}
