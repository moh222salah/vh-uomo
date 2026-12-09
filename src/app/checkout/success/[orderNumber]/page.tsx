import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/orders';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Order confirmed', robots: { index: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const record = await getOrder(orderNumber);
  if (!record) notFound();
  const locale = await getLocale();
  const { order, items } = record;

  return (
    <div className="shell max-w-3xl py-16">
      <p className="eyebrow">{t(locale, 'checkout.success.title')}</p>
      <h1 className="mt-4 text-3xl md:text-4xl">{order.order_number}</h1>
      <p className="mt-3 text-sm text-ink/70">{t(locale, 'checkout.success.body')}</p>

      <div className="card mt-8 p-6">
        <ul className="divide-y divide-stone">
          {items.map((item) => (
            <li key={String(item.id)} className="flex justify-between gap-4 py-3 text-sm">
              <span>
                {String(item.name_en)}
                <span className="block text-[11px] text-ink/45">
                  {String(item.color_en)} · {String(item.size)} · ×{String(item.qty)}
                </span>
              </span>
              <span>{formatMoney(Number(item.line_total_cents), locale)}</span>
            </li>
          ))}
        </ul>
        <div className="rule my-4" />
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">{t(locale, 'cart.subtotal')}</dt>
            <dd>{formatMoney(order.subtotal_cents, locale)}</dd>
          </div>
          {order.discount_cents > 0 ? (
            <div className="flex justify-between text-brass">
              <dt>{t(locale, 'cart.discount')}</dt>
              <dd>−{formatMoney(order.discount_cents, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-ink/60">{t(locale, 'cart.shipping')}</dt>
            <dd>{order.shipping_cents === 0 ? '—' : formatMoney(order.shipping_cents, locale)}</dd>
          </div>
          {order.cod_fee_cents > 0 ? (
            <div className="flex justify-between">
              <dt className="text-ink/60">{t(locale, 'cart.cod')}</dt>
              <dd>{formatMoney(order.cod_fee_cents, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-base font-medium">
            <dt>{t(locale, 'cart.total')}</dt>
            <dd>{formatMoney(order.total_cents, locale)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[11px] text-ink/50">
          {order.payment_method} · {order.governorate} · {order.status}
        </p>
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/collections" className="btn btn-ghost">{t(locale, 'home.hero.cta')}</Link>
        <Link href="/account" className="btn">{t(locale, 'account.orders')}</Link>
      </div>
    </div>
  );
}
