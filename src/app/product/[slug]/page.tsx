import type { Metadata } from 'next';
import Link from 'next/link';
import Tilt from '@/components/Tilt';
import ZoomPan from '@/components/ZoomPan';
import { notFound } from 'next/navigation';
import AddToCartForm from '@/components/AddToCartForm';
import { getProduct, listProducts } from '@/lib/catalog';
import ProductCard from '@/components/ProductCard';
import { formatMoney } from '@/lib/money';
import { getLocale, pick, t } from '@/lib/i18n';
import Photo from '@/components/Photo';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import { productPhoto } from '@/lib/imagery';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMetadata, productLd } from '@/lib/seo';
import { publicPath } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo';
import { catalogueStatus } from '@/lib/provenance';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) return { title: 'Piece', robots: { index: false, follow: false } };
  const locale = await getLocale();
  const name = pick(detail.product as unknown as Record<string, unknown>, 'name', locale);
  const summary = pick(detail.product as unknown as Record<string, unknown>, 'summary', locale);
  const photo = productPhoto(detail.product.slug);
  return pageMetadata({
    internal: `/product/${slug}`,
    locale,
    title: name,
    description: summary,
    photo,
    photoAlt: photo.alt[locale],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) notFound();
  const locale = await getLocale();
  const { product, variants, fabric, collection } = detail;
  const name = pick(product as unknown as Record<string, unknown>, 'name', locale);
  const summary = pick(product as unknown as Record<string, unknown>, 'summary', locale);
  const photo = productPhoto(product.slug);
  const pieceUrl = absoluteUrl(encodeURI(publicPath(`/product/${product.slug}`, locale)));
  const demo = catalogueStatus(product.slug) === 'demo';
  const related = collection
    ? (await listProducts({ collection: collection.slug, limit: 5 })).filter((item) => item.id !== product.id).slice(0, 4)
    : [];
  const inStock = variants.some((variant) => variant.stock > 0);
  const waText =
    locale === 'ar'
      ? `مرحباً، أستفسر عن ${name} (${formatMoney(product.price_cents, 'ar')}) — ${pieceUrl}`
      : `Hello, I would like to ask about ${name} (${formatMoney(product.price_cents, 'en')}) — ${pieceUrl}`;
  const structuredData = [
    productLd({
      name,
      description: summary,
      slug: product.slug,
      sku: variants[0]?.sku ?? product.slug,
      category: collection ? pick(collection as unknown as Record<string, unknown>, 'name', locale) : null,
      photo,
      priceCents: product.price_cents,
      inStock,
      demo,
    }),
    breadcrumbLd(
      [
        { internal: '/', name: locale === 'ar' ? 'الرئيسية' : 'Home' },
        { internal: '/collections', name: t(locale, 'collections.title') },
        ...(collection
          ? [
              {
                internal: `/collections/${collection.slug}`,
                name: pick(collection as unknown as Record<string, unknown>, 'name', locale),
              },
            ]
          : []),
        { internal: `/product/${product.slug}`, name },
      ],
      locale,
    ),
  ];

  return (
    <>
      <WhatsAppMessage text={waText} />
    <div className="shell py-12">
      <JsonLd data={structuredData} />
      <nav className="text-[11px] uppercase tracking-[0.18em] text-ink/50">
        <Link href="/المجموعات" className="hover:text-brass">{t(locale, 'collections.title')}</Link>
        {collection ? (
          <>
            <span className="mx-2">/</span>
            <Link href={`/المجموعات/${collection.slug}`} className="hover:text-brass">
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
          {demo ? (
            <p className="mt-2 inline-block border border-brass/50 bg-ivory/90 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-brass">
              {t(locale, 'product.demoChip')}
            </p>
          ) : null}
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
              <dl className="spec-grid mt-6 grid grid-cols-2 text-xs">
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
            <Link href="/المصدر" className="mt-6 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'product.provenance')} →
            </Link>
            {product.made_to_measure ? (
              <Link href="/الأتيليه" className="btn btn-ghost mt-6">{t(locale, 'home.hero.secondary')}</Link>
            ) : null}
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20 border-t border-stone pt-10">
          <h2 className="text-2xl md:text-3xl">{locale === 'ar' ? 'من المجموعة نفسها' : 'From the same collection'}</h2>
          <div className="rail-grid mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
    </>
  );
}
