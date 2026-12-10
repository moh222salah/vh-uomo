import Link from 'next/link';
import Tilt from '@/components/Tilt';
import Photo from '@/components/Photo';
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
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <Tilt max={6}>
      <div className="relative aspect-[4/5] overflow-hidden border border-stone bg-mist transition group-hover:border-ink">
        <Photo photo={photo} alt={alt} sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw" />
        {catalogueStatus(product.slug) === 'demo' ? (
          <span className="absolute right-3 top-3 border border-brass/50 bg-ivory/90 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-brass">
            {t(locale, 'product.demoChip')}
          </span>
        ) : null}
        {product.made_to_measure ? (
          <span className="absolute bottom-4 left-4 border border-white/60 bg-ivory/90 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-ink/70">
            {t(locale, 'product.mtm')}
          </span>
        ) : null}
      </div>
      </Tilt>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium">{pick(product as unknown as Record<string, unknown>, 'name', locale)}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-ink/60">
            {pick(product as unknown as Record<string, unknown>, 'summary', locale)}
          </p>
        </div>
        <span className="whitespace-nowrap text-sm text-brass">{formatMoney(product.price_cents, locale)}</span>
      </div>
    </Link>
  );
}
