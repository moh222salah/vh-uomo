import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { getCollection, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) return { title: 'Collection' };
  return { title: collection.name_en, description: collection.tagline_en };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const locale = await getLocale();
  const products = await listProducts({ collection: slug, limit: 40 });

  return (
    <div className="shell py-14">
      <Link href="/collections" className="text-[11px] uppercase tracking-[0.2em] text-brass">← {t(locale, 'collections.title')}</Link>
      <h1 className="mt-5 text-3xl md:text-4xl">{pick(collection as unknown as Record<string, unknown>, 'name', locale)}</h1>
      <p className="mt-3 max-w-xl text-sm text-ink/65">{pick(collection as unknown as Record<string, unknown>, 'tagline', locale)}</p>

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
