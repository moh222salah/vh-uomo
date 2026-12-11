import type { Metadata } from 'next';
import Link from 'next/link';
import Tilt from '@/components/Tilt';
import ZoomPan from '@/components/ZoomPan';
import { notFound } from 'next/navigation';
import AddToCartForm from '@/components/AddToCartForm';
import { getProduct } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { getLocale, pick, t } from '@/lib/i18n';
import Photo from '@/components/Photo';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import { productPhoto } from '@/lib/imagery';
import { alternatesFor } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) return { title: 'Piece' };
  return {
    title: detail.product.name_en,
    description: detail.product.summary_en,
    alternates: alternatesFor(`/المنتج/${slug}`),
    openGraph: { title: detail.product.name_en, description: detail.product.summary_en },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) notFound();
  const locale = await getLocale();
  const { product, variants, fabric, collection } = detail;
  const siteUrl = process.env.SITE_URL ?? 'https://vh-uomo.vercel.app';
  const waText =
    locale === 'ar'
      ? `مرحباً، أستفسر عن ${product.name_ar} (${formatMoney(product.price_cents, 'ar')}) — ${siteUrl}/product/${product.slug}`
      : `Hello, I would like to ask about ${product.name_en} (${formatMoney(product.price_cents, 'en')}) — ${siteUrl}/product/${product.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name_en,
    description: product.summary_en,
    brand: { '@type': 'Brand', name: 'VH Uomo' },
    category: collection?.name_en,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EGP',
      price: (product.price_cents / 100).toFixed(2),
      availability: variants.some((variant) => variant.stock > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <WhatsAppMessage text={waText} />
    <div className="shell py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="flex flex-wrap items-center gap-1 text-[11px] uppercase tracking-[0.18em] text-ink/50">
        <Link href="/المجموعات" className="tap px-1 hover:text-brass">{t(locale, 'collections.title')}</Link>
        {collection ? (
          <>
            <span className="mx-2">/</span>
            <Link href={`/المجموعات/${collection.slug}`} className="tap px-1 hover:text-brass">
              {pick(collection as unknown as Record<string, unknown>, 'name', locale)}
            </Link>
          </>
        ) : null}
      </nav>

      <div className="mt-8 grid gap-12 md:grid-cols-[1.05fr_0.95fr]">
        <Tilt max={5}>
        <ZoomPan className="relative aspect-[4/5] overflow-hidden border border-stone bg-mist">
          <Photo
            photo={productPhoto(product.slug)}
            alt={productPhoto(product.slug).alt[locale]}
            sizes="(min-width: 768px) 46vw, 92vw"
            priority
          />
          <span className="absolute bottom-4 left-4 bg-ivory/90 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-ink/60">
            {fabric?.mill ?? 'Maison cloth'}
          </span>
        </ZoomPan>
        </Tilt>

        <div className="md:sticky md:top-24 md:self-start">
          <h1 className="gradient-text text-4xl leading-tight md:text-5xl">
            {pick(product as unknown as Record<string, unknown>, 'name', locale)}
          </h1>
          <p className="mt-3 text-lg text-brass">{formatMoney(product.price_cents, locale)}</p>
          <p className="mt-5 text-sm leading-relaxed text-ink/70">
            {pick(product as unknown as Record<string, unknown>, 'summary', locale)}
          </p>

          <AddToCartForm
            locale={locale}
            priceCents={product.price_cents}
            variants={variants.map((variant) => ({
              id: variant.id,
              size: variant.size,
              colorEn: variant.color_en,
              colorAr: variant.color_ar,
              colorHex: variant.color_hex,
              stock: variant.stock,
            }))}
          />

          <div className="mt-10 border-t border-stone pt-6">
            <p className="text-sm leading-relaxed text-ink/70">
              {pick(product as unknown as Record<string, unknown>, 'story', locale)}
            </p>
            {fabric ? (
              <dl className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="label">{t(locale, 'product.fabric')}</dt>
                  <dd>{fabric.mill}</dd>
                </div>
                <div>
                  <dt className="label">{t(locale, 'product.composition')}</dt>
                  <dd>{fabric.composition}</dd>
                </div>
                <div>
                  <dt className="label">{t(locale, 'product.weight')}</dt>
                  <dd>{fabric.weight_gsm} g/m²</dd>
                </div>
                <div>
                  <dt className="label">{t(locale, 'product.season')}</dt>
                  <dd>{fabric.season}</dd>
                </div>
              </dl>
            ) : null}
            <Link href="/المصدر" className="tap mt-3 text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'product.provenance')} →
            </Link>
            {product.made_to_measure ? (
              <Link href="/الأتيليه" className="btn btn-ghost mt-6">{t(locale, 'home.hero.secondary')}</Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
