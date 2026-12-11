import type { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getLocale, pick, t } from '@/lib/i18n';
import { listCollections, listProducts } from '@/lib/catalog';
import { alternatesFor } from '@/lib/site';

export const metadata: Metadata = { title: 'Collections', alternates: alternatesFor('/المجموعات') };

export default async function CollectionsPage() {
  const locale = await getLocale();
  const collections = await listCollections();
  const products = await listProducts({ limit: 60 });

  return (
    <div className="page-hero shell py-14">
      <div className="hero-aurora" aria-hidden />
      <p className="eyebrow relative">VH Uomo</p>
      <h1 className="gradient-text relative mt-4 text-4xl md:text-6xl">{t(locale, 'collections.title')}</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {collections.map((collection) => (
          <Link
            key={collection.slug}
            href={`/المجموعات/${collection.slug}`}
            className="inline-flex min-h-11 items-center border border-stone px-3 py-2 text-[11px] uppercase tracking-[0.18em] hover:border-ink"
          >
            {pick(collection as unknown as Record<string, unknown>, 'name', locale)}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="mt-12 text-sm text-ink/60">{t(locale, 'collections.empty')}</p>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
