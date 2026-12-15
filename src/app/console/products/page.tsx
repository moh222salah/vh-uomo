import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { query } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { getLocale } from '@/lib/i18n';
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
  collection_en: string | null;
  units: number;
  variants: number;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const notices = await searchParams;
  const products = await query<Row>(
    `SELECT p.id, p.slug, p.name_ar, p.name_en, p.price_cents, p.active, p.featured, p.made_to_measure,
            c.name_ar AS collection_ar, c.name_en AS collection_en,
            COALESCE(SUM(v.stock), 0) AS units,
            COUNT(v.id) AS variants
       FROM products p
       LEFT JOIN collections c ON c.slug = p.collection_slug
       LEFT JOIN variants v ON v.product_id = p.id
      GROUP BY p.id, c.name_ar, c.name_en
      ORDER BY p.active DESC, p.id ASC`,
  );

  const published = products.filter((product) => product.active).length;

  return (
    <div>
      <PageHead
        title={say('Products', 'المنتجات')}
        en={say('المنتجات', 'Products')}
        note={say('Price and status here are what the client sees in the store. Archiving hides the piece from the store without deleting it.', 'السعر والحالة هنا هما ما يراه العميل في المتجر. الأرشفة تخفي القطعة من المتجر ولا تحذفها.')}
      />
      <Notice saved={notices.saved} error={notices.error} />
      <div className="mt-4"><Link href="/الإدارة/المنتجات/new" className="btn">{say('New product', 'إضافة منتج جديد')}</Link></div>

      <p className="mt-4 text-[11px] text-ink/50">
        {say(`${count(products.length, locale)} products · ${count(published, locale)} published · ${count(products.length - published, locale)} archived`, `${count(products.length, locale)} منتجًا · ${count(published, locale)} منشور · ${count(products.length - published, locale)} مؤرشف`)}
      </p>

      <ul className="mt-4 divide-y divide-stone border-y border-stone">
        {products.map((product) => (
          <li key={product.id} className="py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm">
                  <Link href={`/الإدارة/المنتجات/${product.id}`} className="hover:text-brass">
                    {locale === 'ar' ? product.name_ar : product.name_en}
                  </Link>
                </p>
                <p className={`text-[10px] text-ink/35 ${locale === 'ar' ? 'uppercase tracking-[0.14em]' : ''}`} dir={locale === 'ar' ? 'ltr' : 'rtl'}>{locale === 'ar' ? product.name_en : product.name_ar}</p>
                <p className="mt-1 text-[11px] text-ink/50">
                  {(locale === 'ar' ? product.collection_ar : product.collection_en) ?? say('No collection', 'بدون مجموعة')}
                  {product.made_to_measure ? (
                    <span className="ms-2 border border-stone px-1 text-[9px] text-ink/50">{say('Made to measure', 'على المقاس')}</span>
                  ) : null}
                </p>
              </div>
              <div className="shrink-0 text-end">
                <p className="text-sm">{formatMoney(product.price_cents, locale)}</p>
                <p className={`text-[11px] ${product.units === 0 ? 'text-clay' : 'text-ink/50'}`}>
                  {count(product.units, locale)} {say('units', 'وحدة')}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone/50 pt-2">
              <span className="text-[11px]">
                {product.active ? <span className="text-jade">{say('Published', 'منشور')}</span> : <span className="text-ink/45">{say('Archived', 'مؤرشف')}</span>}
                {product.featured ? <span className="ms-2 text-brass">{say('Featured on home', 'مميّز في الرئيسية')}</span> : null}
                <span className="ms-2 text-ink/35">{count(product.variants, locale)} {say('size/colour', 'مقاس/لون')}</span>
              </span>
              <span className="flex shrink-0 items-center gap-4">
                <Link href={`/الإدارة/المنتجات/${product.id}`} className="text-[11px] text-brass hover:text-ink">
                  {say('Edit', 'تعديل')}
                </Link>
                <form action={toggleProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button type="submit" className="text-[11px] text-ink/55 hover:text-ink">
                    {product.active ? say('Archive', 'أرشفة') : say('Publish', 'نشر')}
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
