import type { Metadata } from 'next';
import Link from 'next/link';
import { removeCartLineAction, updateCartLineAction } from '@/app/actions';
import { readCart, readCartToken } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { computeTotals } from '@/lib/pricing';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import Photo from '@/components/Photo';
import { productPhoto } from '@/lib/imagery';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/cart', locale);
  const photo = sectionPhoto('studio-ties');
  return pageMetadata({
    internal: '/cart',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
    index: false,
  });
}

export default async function CartPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const locale = await getLocale();
  const token = await readCartToken();
  const lines = await readCart(token);
  const user = await getCurrentUser();
  const totals = computeTotals({
    lines: lines.map((line) => ({
      unitPriceCents: line.unitPriceCents,
      qty: line.qty,
      eligibleForDiscount: !line.madeToMeasure,
    })),
    tier: user?.membership_tier ?? 'none',
    governorate: 'Cairo',
    paymentMethod: 'cod',
  });

  const waText =
    lines.length === 0
      ? locale === 'ar'
        ? 'مرحباً، عندي استفسار عن VH أومو.'
        : 'Hello, I have a question about VH Uomo.'
      : locale === 'ar'
        ? `مرحباً، عندي سؤال عن سلتي: ${lines.length} ${lines.length === 1 ? 'قطعة' : 'قطع'} بإجمالي ${formatMoney(totals.totalCents, 'ar')}.`
        : `Hello, I have a question about my basket: ${lines.length} ${lines.length === 1 ? 'piece' : 'pieces'} totalling ${formatMoney(totals.totalCents, 'en')}.`;

  return (
    <div className="page-hero shell py-14">
      <div className="hero-aurora" aria-hidden />
      <WhatsAppMessage text={waText} />
      <h1 className="gradient-text relative text-4xl md:text-5xl">{t(locale, 'cart.title')}</h1>
      <p className="relative mt-4 max-w-2xl text-xs leading-relaxed text-ink/50">{t(locale, 'cart.demoNotice')}</p>
      {error ? <p className="mt-4 border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{error}</p> : null}

      {lines.length === 0 ? (
        <div className="mt-10">
          <p className="text-sm text-ink/60">{t(locale, 'cart.empty')}</p>
          <Link href="/المجموعات" className="btn mt-6">{t(locale, 'home.hero.cta')}</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 md:grid-cols-[1.4fr_0.6fr]">
          <div className="divide-y divide-stone border-y border-stone">
            {lines.map((line) => (
              <div key={line.variantId} className="flex flex-wrap items-center gap-4 py-5">
                <div className="h-16 w-14 shrink-0 overflow-hidden border border-stone bg-mist">
                  <Photo photo={productPhoto(line.productSlug)} alt={line.productName} sizes="56px" />
                </div>
                <div className="min-w-40 flex-1">
                  <Link href={`/المنتج/${line.productSlug}`} className="text-sm font-medium hover:text-brass">
                    {line.productName}
                  </Link>
                  <p className="mt-1 text-xs text-ink/60">
                    {line.color} · {line.size}
                    {line.madeToMeasure ? ` · ${t(locale, 'cart.mtm')}` : ''}
                  </p>
                </div>
                <form action={updateCartLineAction} className="flex items-center gap-2">
                  <input type="hidden" name="variantId" value={line.variantId} />
                  <input
                    type="number"
                    name="qty"
                    defaultValue={line.qty}
                    min={1}
                    max={Math.max(1, line.stock)}
                    className="field w-16"
                    aria-label="Quantity"
                  />
                  <button type="submit" className="text-[10px] uppercase tracking-[0.16em] text-ink/60 hover:text-brass">
                    {t(locale, 'cart.update')}
                  </button>
                </form>
                <span className="w-24 text-end text-sm">{formatMoney(line.unitPriceCents * line.qty, locale)}</span>
                <form action={removeCartLineAction}>
                  <input type="hidden" name="variantId" value={line.variantId} />
                  <button type="submit" className="text-[10px] uppercase tracking-[0.16em] text-clay/70 hover:text-clay">
                    {t(locale, 'cart.remove')}
                  </button>
                </form>
              </div>
            ))}
          </div>

          <aside className="card h-fit p-6">
            <h2 className="text-lg">{t(locale, 'cart.total')}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/60">{t(locale, 'cart.subtotal')}</dt>
                <dd>{formatMoney(totals.subtotalCents, locale)}</dd>
              </div>
              {totals.discountCents > 0 ? (
                <div className="flex justify-between text-brass">
                  <dt>{t(locale, 'cart.discount')}</dt>
                  <dd>−{formatMoney(totals.discountCents, locale)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-ink/60">{t(locale, 'cart.shipping')}</dt>
                <dd>{totals.shippingCents === 0 ? '—' : formatMoney(totals.shippingCents, locale)}</dd>
              </div>
              {totals.codFeeCents > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-ink/60">{t(locale, 'cart.cod')}</dt>
                  <dd>{formatMoney(totals.codFeeCents, locale)}</dd>
                </div>
              ) : null}
              <div className="rule my-2" />
              <div className="flex justify-between text-base font-medium">
                <dt>{t(locale, 'cart.total')}</dt>
                <dd>{formatMoney(totals.totalCents, locale)}</dd>
              </div>
              <p className="text-[11px] text-ink/50">
                {t(locale, 'cart.vat')}: {formatMoney(totals.vatPortionCents, locale)}
              </p>
            </dl>
            <Link href="/الدفع" className="btn mt-6 w-full">{t(locale, 'cart.checkout')}</Link>
            <p className="mt-3 text-[11px] leading-relaxed text-ink/50">
              {t(locale, 'cart.deliveryNote')}
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
