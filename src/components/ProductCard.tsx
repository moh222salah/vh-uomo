import Link from 'next/link';
import Tilt from '@/components/Tilt';
import Photo from '@/components/Photo';
import { addToCartAction } from '@/app/actions';
import { listStockedVariants } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { getLocale, pick, t } from '@/lib/i18n';
import { productPhoto } from '@/lib/imagery';
import { catalogueStatus } from '@/lib/provenance';
import type { Locale, Product } from '@/lib/types';

export default async function ProductCard({
  product,
  locale,
}: {
  product: Product;
  locale: Locale;
  swatch?: string;
}) {
  const photo = productPhoto(product.slug);
  const alt = photo.alt[locale];
  const name = pick(product as unknown as Record<string, unknown>, 'name', locale);
  const variants = (await listStockedVariants()).filter((variant) => variant.product_id === product.id);
  const colours = [...new Map(variants.map((variant) => [variant.color_hex, locale === 'ar' ? variant.color_ar : variant.color_en]))];
  const addLabel = t(locale, 'product.add');
  return (
    <article className="product-card">
      <Link href={`/المنتج/${product.slug}`} className="product-card-media" tabIndex={-1} aria-hidden>
        <Tilt max={4}>
          <div className="product-card-frame">
            <Photo photo={photo} alt={alt} sizes="(min-width: 1024px) 300px, (min-width: 640px) 30vw, 46vw" />
            {catalogueStatus(product.slug) === 'demo' ? (
              <span className="product-card-chip end-2 top-2">{t(locale, 'product.demoChip')}</span>
            ) : null}
            {product.made_to_measure ? <span className="product-card-chip bottom-2 start-2">{t(locale, 'product.mtm')}</span> : null}
            <span className="product-card-view">{locale === 'ar' ? 'عرض القطعة' : 'View the piece'}</span>
          </div>
        </Tilt>
      </Link>
      <div className="product-card-body">
        <div className="product-card-swatches">
          {colours.map(([hex, colour]) => (
            <span key={hex} style={{ background: hex }} title={colour} />
          ))}
        </div>
        <h3 className="product-card-name">
          <Link href={`/المنتج/${product.slug}`}>{name}</Link>
        </h3>
        <p className="product-card-summary">{pick(product as unknown as Record<string, unknown>, 'summary', locale)}</p>
        <div className="product-card-foot">
          <span className="product-card-price numeral">{formatMoney(product.price_cents, locale)}</span>
          {variants.length === 0 ? (
            <span className="product-card-soldout">{t(locale, 'product.soldOut')}</span>
          ) : (
            <details className="quick-add" name="quick-add">
              <summary className="quick-add-button" aria-label={`${addLabel}: ${name}`} title={addLabel}>
                <svg aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8h14l-1 12H6L5 8Z" />
                  <path d="M9 8V6.5a3 3 0 0 1 6 0V8M12 11.5v5M9.5 14h5" />
                </svg>
              </summary>
              <form action={addToCartAction} className="quick-add-panel">
                <p>{addLabel} · {t(locale, 'product.size')}</p>
                {colours.map(([hex, colour]) => (
                  <div key={hex} role="group" aria-label={colour}>
                    <span>
                      <i aria-hidden style={{ background: hex }} />
                      {colour}
                    </span>
                    {variants
                      .filter((variant) => variant.color_hex === hex)
                      .map((variant) => (
                        <button key={variant.id} type="submit" name="variantId" value={variant.id} aria-label={`${addLabel}: ${variant.size} ${colour}`}>
                          {variant.size}
                        </button>
                      ))}
                  </div>
                ))}
              </form>
            </details>
          )}
        </div>
      </div>
    </article>
  );
}
