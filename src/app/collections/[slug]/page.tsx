import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import ProductCard from '@/components/ProductCard';
import { getCollection, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';
import Photo from '@/components/Photo';
import { collectionPhoto } from '@/lib/imagery';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) return { title: 'Collection', robots: { index: false, follow: false } };
  const locale = await getLocale();
  const photo = collectionPhoto(collection.slug);
  const name = pick(collection as unknown as Record<string, unknown>, 'name', locale);
  const tagline = pick(collection as unknown as Record<string, unknown>, 'tagline', locale);
  return pageMetadata({
    internal: `/collections/${collection.slug}`,
    locale,
    title: name,
    description: tagline,
    photo,
    photoAlt: photo.alt[locale],
  });
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const locale = await getLocale();
  const products = await listProducts({ collection: slug, limit: 40 });

  return (
    <div className="page-hero shell py-14">
      <JsonLd
        data={breadcrumbLd(
          [
            { internal: '/', name: locale === 'ar' ? 'الرئيسية' : 'Home' },
            { internal: '/collections', name: t(locale, 'collections.title') },
            { internal: `/collections/${collection.slug}`, name: pick(collection as unknown as Record<string, unknown>, 'name', locale) },
          ],
          locale,
        )}
      />
      <div className="hero-aurora" aria-hidden />
      <Link href="/المجموعات" className="text-[11px] uppercase tracking-[0.2em] text-brass">← {t(locale, 'collections.title')}</Link>
      <div className="mt-5 grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div>
          <h1 className="gradient-text relative text-4xl md:text-5xl">{pick(collection as unknown as Record<string, unknown>, 'name', locale)}</h1>
          <p className="mt-3 max-w-xl text-sm text-ink/65">{pick(collection as unknown as Record<string, unknown>, 'tagline', locale)}</p>
        </div>
        <div className="aspect-[3/2] overflow-hidden border border-stone bg-mist">
          <Photo
            photo={collectionPhoto(collection.slug)}
            alt={collectionPhoto(collection.slug).alt[locale]}
            sizes="(min-width: 768px) 40vw, 92vw"
            priority
          />
        </div>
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
