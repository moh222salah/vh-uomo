import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import StoreGrid from '@/components/StoreGrid';
import { getLocale, pick, t } from '@/lib/i18n';
import { listCollections, listProducts } from '@/lib/catalog';
import { breadcrumbLd, pageMetadata, sectionPhoto } from '@/lib/seo';
import { pageSeoCopy } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = await pageSeoCopy('/collections', locale);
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

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const { sort } = await searchParams;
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
      <StoreGrid collections={collections} products={products} sort={sort} locale={locale} />
    </div>
  );
}
