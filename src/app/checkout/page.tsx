import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CheckoutForm from '@/components/CheckoutForm';
import { readCart, readCartToken } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { computeTotals } from '@/lib/pricing';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import { WhatsAppMessage } from '@/components/WhatsAppContext';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage() {
  const locale = await getLocale();
  const token = await readCartToken();
  const lines = await readCart(token);
  if (lines.length === 0) redirect('/cart');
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
    locale === 'ar'
      ? `مرحباً، عندي سؤال قبل إتمام الطلب: ${lines.length} ${lines.length === 1 ? 'قطعة' : 'قطع'} بإجمالي ${formatMoney(totals.totalCents, 'ar')}.`
      : `Hello, I have a question before checking out: ${lines.length} ${lines.length === 1 ? 'piece' : 'pieces'} totalling ${formatMoney(totals.totalCents, 'en')}.`;

  return (
    <div className="page-hero shell py-14">
      <div className="hero-aurora" aria-hidden />
      <WhatsAppMessage text={waText} />
      <h1 className="gradient-text relative text-4xl md:text-5xl">{t(locale, 'checkout.title')}</h1>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.3fr_0.7fr]">
        <CheckoutForm
          locale={locale}
          email={user?.email ?? ''}
          name={user?.name ?? ''}
          phone={user?.phone ?? ''}
        />
        <aside className="card h-fit p-6">
          <h2 className="text-lg">{t(locale, 'cart.title')}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((line) => (
              <li key={line.variantId} className="flex justify-between gap-3">
                <span className="text-ink/70">
                  {line.productName}
                  <span className="block text-[11px] text-ink/45">{line.color} · {line.size} · ×{line.qty}</span>
                </span>
                <span>{formatMoney(line.unitPriceCents * line.qty, locale)}</span>
              </li>
            ))}
          </ul>
          <div className="rule my-4" />
          <div className="flex justify-between text-sm">
            <span className="text-ink/60">{t(locale, 'cart.subtotal')}</span>
            <span>{formatMoney(totals.subtotalCents, locale)}</span>
          </div>
          <div className="mt-1 flex justify-between text-sm">
            <span className="text-ink/60">{t(locale, 'cart.shipping')}</span>
            <span>{formatMoney(totals.shippingCents, locale)}</span>
          </div>
          {totals.discountCents > 0 ? (
            <div className="mt-1 flex justify-between text-sm text-brass">
              <span>{t(locale, 'cart.discount')}</span>
              <span>−{formatMoney(totals.discountCents, locale)}</span>
            </div>
          ) : null}
          <p className="mt-3 text-[11px] leading-relaxed text-ink/50">
            {t(locale, 'checkout.totalNote')}
          </p>
        </aside>
      </div>
    </div>
  );
}
