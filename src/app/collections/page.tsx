import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import ProductCard from '@/components/ProductCard';
import { getLocale, pick, t } from '@/lib/i18n';
import { listCollections, listProducts } from '@/lib/catalog';
import { breadcrumbLd, pageMetadata, sectionPhoto } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/collections', locale);
  const photo = sectionPhoto('suit-blue');
  return pageMetadata({
    internal: '/collections',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

export default async function CollectionsPage() {
  const locale = await getLocale();
  const collections = await listCollections();
  const products = await listProducts({ limit: 60 });

  return (
    <div className="page-hero shell py-14">
      <JsonLd
        data={breadcrumbLd(
          [
            { internal: '/', name: locale === 'ar' ? 'الرئيسية' : 'Home' },
            { internal: '/collections', name: t(locale, 'collections.title') },
          ],
          locale,
        )}
      />
      <div className="hero-aurora" aria-hidden />
      <p className="eyebrow relative">VH Uomo</p>
      <h1 className="gradient-text relative mt-4 text-4xl md:text-6xl">{t(locale, 'collections.title')}</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {collections.map((collection) => (
          <Link
            key={collection.slug}
            href={`/المجموعات/${collection.slug}`}
            className="border border-stone px-3 py-2 text-[11px] uppercase tracking-[0.18em] hover:border-ink"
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
