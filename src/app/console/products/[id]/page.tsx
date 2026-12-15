import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query, queryOne } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { saveStockSheetAction, updateProductAction } from '../../actions';
import { Notice, PageHead, count } from '../../_ui';
import type { Product } from '@/lib/types';
import { getLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

interface VariantRow {
  id: number;
  sku: string;
  size: string;
  color_ar: string;
  color_en: string;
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
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const { id } = await params;
  const notices = await searchParams;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await queryOne<Product & { collection_ar: string | null; collection_en: string | null }>(
    `SELECT p.*, c.name_ar AS collection_ar, c.name_en AS collection_en
       FROM products p LEFT JOIN collections c ON c.slug = p.collection_slug
      WHERE p.id = ?`,
    [productId],
  );
  if (!product) notFound();

  const variants = await query<VariantRow>(
    'SELECT id, sku, size, color_ar, color_en, stock FROM variants WHERE product_id = ? ORDER BY size, color_ar',
    [productId],
  );
  const units = variants.reduce((sum, variant) => sum + variant.stock, 0);

  return (
    <div>
      <p className="text-[11px] text-ink/45">
        <Link href="/الإدارة/المنتجات" className="hover:text-brass">{say('Products', 'المنتجات')}</Link>
        <span className="mx-2 text-ink/25">/</span>
        {locale === 'ar' ? product.name_ar : product.name_en}
      </p>

      <PageHead
        title={locale === 'ar' ? product.name_ar : product.name_en}
        en={locale === 'ar' ? product.name_en : product.name_ar}
        note={say(`${product.collection_en ?? 'No collection'} · ${count(variants.length, locale)} size/colour · ${count(units, locale)} units in stock · ${formatMoney(product.price_cents, locale)}`, `${product.collection_ar ?? 'بدون مجموعة'} · ${count(variants.length, locale)} مقاس/لون · ${count(units, locale)} وحدة في المخزون · ${formatMoney(product.price_cents, locale)}`)}
      />
      <Notice saved={notices.saved} error={notices.error} />

      <form action={updateProductAction} className="mt-6 space-y-4">
        <input type="hidden" name="id" value={product.id} />
        <div>
          <label className="label" htmlFor="nameAr">{say('Name in Arabic', 'الاسم بالعربية')}</label>
          <input id="nameAr" name="nameAr" defaultValue={product.name_ar} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="nameEn">{say('Name in English', 'الاسم بالإنجليزية')}</label>
          <input id="nameEn" name="nameEn" defaultValue={product.name_en} className="field" dir="ltr" required />
        </div>
        <div>
          <label className="label" htmlFor="summaryAr">{say('Short description in Arabic', 'الوصف المختصر بالعربية')}</label>
          <textarea id="summaryAr" name="summaryAr" defaultValue={product.summary_ar} rows={3} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="summaryEn">{say('Short description in English', 'الوصف المختصر بالإنجليزية')}</label>
          <textarea id="summaryEn" name="summaryEn" defaultValue={product.summary_en} rows={3} className="field" dir="ltr" required />
        </div>
        <div>
          <label className="label" htmlFor="priceEgp">{say('Price (EGP)', 'السعر بالجنيه')}</label>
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
            {say('Stored in piastres; the store shows it in pounds, VAT included.', 'يُحفظ بالمليم؛ المتجر يعرضه بالجنيه شاملًا ضريبة القيمة المضافة.')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" defaultChecked={Boolean(product.active)} className="accent-brass" />
            {say('Published in the store', 'منشور في المتجر')}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={Boolean(product.featured)} className="accent-brass" />
            {say('Featured on home', 'مميّز في الرئيسية')}
          </label>
        </div>
        <button type="submit" className="btn">{say('Save product', 'حفظ المنتج')}</button>
      </form>

      <section className="mt-10">
        <h2 className="border-b border-stone pb-2 text-lg">{say('Stock', 'المخزون')}</h2>
        <p className="mt-2 text-[11px] leading-relaxed text-ink/55">
          {say('Quantity per size and colour. Saving writes only the rows whose number changed.', 'الكمية لكل مقاس ولون. الحفظ يكتب فقط الصفوف التي تغيّر رقمها.')}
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
                    <span className="text-ink/70">{locale === 'ar' ? variant.color_ar : variant.color_en}</span>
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
                  aria-label={say(`Quantity for size ${variant.size}, colour ${variant.color_en}`, `الكمية لمقاس ${variant.size} لون ${variant.color_ar}`)}
                />
              </li>
            ))}
          </ul>
          <button type="submit" className="btn mt-4">{say('Save stock', 'حفظ المخزون')}</button>
        </form>
      </section>
    </div>
  );
}
