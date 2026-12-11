import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CheckoutForm from '@/components/CheckoutForm';
import CheckoutSummary from '@/components/CheckoutSummary';
import { readCart, readCartToken } from '@/lib/cart';
import { getCurrentUser } from '@/lib/auth';
import { computeTotals } from '@/lib/pricing';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/checkout', locale);
  const photo = sectionPhoto('studio-ties');
  return pageMetadata({
    internal: '/checkout',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
    index: false,
  });
}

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
      <p className="relative mt-4 max-w-2xl text-xs leading-relaxed text-ink/50">{t(locale, 'cart.demoNotice')}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.3fr_0.7fr]">
        <CheckoutForm
          locale={locale}
          email={user?.email ?? ''}
          name={user?.name ?? ''}
          phone={user?.phone ?? ''}
        />
        <CheckoutSummary
          locale={locale}
          tier={user?.membership_tier ?? 'none'}
          formId="checkout-form"
          lines={lines.map((line) => ({
            variantId: line.variantId,
            productName: line.productName,
            color: line.color,
            size: line.size,
            qty: line.qty,
            unitPriceCents: line.unitPriceCents,
            madeToMeasure: line.madeToMeasure,
          }))}
        />
      </div>
    </div>
  );
}
