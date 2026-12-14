import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { query } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { toggleProductAction } from '../actions';
import { Notice, PageHead, count } from '../_ui';

export const dynamic = 'force-dynamic';

interface Row {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  price_cents: number;
  active: number;
  featured: number;
  made_to_measure: number;
  collection_ar: string | null;
  units: number;
  variants: number;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const notices = await searchParams;
  const products = await query<Row>(
    `SELECT p.id, p.slug, p.name_ar, p.name_en, p.price_cents, p.active, p.featured, p.made_to_measure,
            c.name_ar AS collection_ar,
            COALESCE(SUM(v.stock), 0) AS units,
            COUNT(v.id) AS variants
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       LEFT JOIN variants v ON v.product_id = p.id
      GROUP BY p.id, c.name_ar
      ORDER BY p.active DESC, p.id ASC`,
  );

  const published = products.filter((product) => product.active).length;

  return (
    <div>
      <PageHead
        title="المنتجات"
        en="Products"
        note="السعر والحالة هنا هما ما يراه العميل في المتجر. الأرشفة تخفي القطعة من المتجر ولا تحذفها."
      />
      <Notice saved={notices.saved} error={notices.error} />
      <div className="mt-4"><Link href="/الإدارة/المنتجات/new" className="btn">إضافة منتج جديد · New product</Link></div>

      <p className="mt-4 text-[11px] text-ink/50">
        {count(products.length)} منتجًا · {count(published)} منشور · {count(products.length - published)} مؤرشف
      </p>

      <ul className="mt-4 divide-y divide-stone border-y border-stone">
        {products.map((product) => (
          <li key={product.id} className="py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm">
                  <Link href={`/الإدارة/المنتجات/${product.id}`} className="hover:text-brass">
                    {product.name_ar}
                  </Link>
                </p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-ink/35" dir="ltr">{product.name_en}</p>
                <p className="mt-1 text-[11px] text-ink/50">
                  {product.collection_ar ?? 'بدون مجموعة'}
                  {product.made_to_measure ? (
                    <span className="ms-2 border border-stone px-1 text-[9px] text-ink/50">على المقاس</span>
                  ) : null}
                </p>
              </div>
              <div className="shrink-0 text-end">
                <p className="text-sm">{formatMoney(product.price_cents, 'ar')}</p>
                <p className={`text-[11px] ${product.units === 0 ? 'text-clay' : 'text-ink/50'}`}>
                  {count(product.units)} وحدة
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone/50 pt-2">
              <span className="text-[11px]">
                {product.active ? <span className="text-jade">منشور</span> : <span className="text-ink/45">مؤرشف</span>}
                {product.featured ? <span className="ms-2 text-brass">مميّز في الرئيسية</span> : null}
                <span className="ms-2 text-ink/35">{count(product.variants)} مقاس/لون</span>
              </span>
              <span className="flex shrink-0 items-center gap-4">
                <Link href={`/الإدارة/المنتجات/${product.id}`} className="text-[11px] text-brass hover:text-ink">
                  تعديل
                </Link>
                <form action={toggleProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button type="submit" className="text-[11px] text-ink/55 hover:text-ink">
                    {product.active ? 'أرشفة' : 'نشر'}
                  </button>
                </form>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
