import Link from 'next/link';
import { formatMoney } from '@/lib/money';
import { pick, t } from '@/lib/i18n';
import type { Locale, Product } from '@/lib/types';

export default function ProductCard({
  product,
  locale,
  swatch,
}: {
  product: Product;
  locale: Locale;
  swatch?: string;
}) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div
        className="relative flex aspect-[4/5] items-end justify-between overflow-hidden border border-stone p-5 transition group-hover:border-ink"
        style={{ background: `linear-gradient(150deg, ${swatch ?? product.accent ?? '#ded6c8'}30, #fffdf9 62%)` }}
      >
        <span className="font-display text-4xl leading-none text-ink/30">{product.name_en.slice(0, 1)}</span>
        {product.made_to_measure ? (
          <span className="border border-ink/20 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-ink/60">
            {t(locale, 'product.mtm')}
          </span>
        ) : null}
      </div>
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
