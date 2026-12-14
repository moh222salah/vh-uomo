import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { pick, t } from '@/lib/i18n';
import type { Collection, Locale, Product } from '@/lib/types';

const SORTS = [
  { key: '', ar: 'المختارة', en: 'Featured' },
  { key: 'price-asc', ar: 'الأقل سعراً', en: 'Price: low to high' },
  { key: 'price-desc', ar: 'الأعلى سعراً', en: 'Price: high to low' },
];

/** The shop floor: collection tabs, a price order, and the pieces on an even grid. */
export default function StoreGrid({
  collections,
  products,
  active,
  sort = '',
  locale,
}: {
  collections: Collection[];
  /** The whole active catalogue; the tabs count from it and the grid filters it. */
  products: Product[];
  active?: string;
  sort?: string;
  locale: Locale;
}) {
  const here = active ? `/المجموعات/${active}` : '/المجموعات';
  const shown = active ? products.filter((product) => product.collection_slug === active) : [...products];
  if (sort === 'price-asc') shown.sort((a, b) => a.price_cents - b.price_cents);
  if (sort === 'price-desc') shown.sort((a, b) => b.price_cents - a.price_cents);

  const tabs = [
    { href: '/المجموعات', slug: undefined, name: locale === 'ar' ? 'الكل' : 'All', count: products.length },
    ...collections.map((collection) => ({
      href: `/المجموعات/${collection.slug}`,
      slug: collection.slug,
      name: pick(collection as unknown as Record<string, unknown>, 'name', locale),
      count: products.filter((product) => product.collection_slug === collection.slug).length,
    })),
  ];

  return (
    <>
      <div className="store-bar">
        <nav className="store-tabs" aria-label={t(locale, 'collections.title')}>
          {tabs.map((tab) => (
            <Link key={tab.href} href={tab.href} className="store-chip" aria-current={tab.slug === active ? 'page' : undefined}>
              {tab.name}
              <span className="store-chip-count">{tab.count}</span>
            </Link>
          ))}
        </nav>
        <div className="store-sort">
          <p className="numeral">
            {shown.length} {locale === 'ar' ? 'قطعة' : shown.length === 1 ? 'piece' : 'pieces'}
          </p>
          <nav className="store-tabs" aria-label={locale === 'ar' ? 'ترتيب القطع' : 'Sort pieces'}>
            {SORTS.map((option) => (
              <Link
                key={option.key}
                href={option.key ? `${here}?sort=${option.key}` : here}
                className="store-order"
                aria-current={option.key === sort ? 'true' : undefined}
                scroll={false}
              >
                {option[locale]}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-12 text-sm text-ink/60">{t(locale, 'collections.empty')}</p>
      ) : (
        <div className="store-grid">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      )}
    </>
  );
}
