'use client';

import { useEffect, useState } from 'react';
import { computeTotals } from '@/lib/pricing';
import { formatMoney } from '@/lib/money';
import { t } from '@/lib/strings';
import type { Locale, MembershipTier } from '@/lib/types';

/**
 * The checkout summary, priced the same way the server prices the order.
 *
 * It used to show the subtotal and a note saying the real total would appear on
 * the next screen, which meant a client placed an order without seeing the
 * delivery band or the cash-on-delivery fee. This reads the governorate and the
 * payment method out of the form as they change and recomputes the whole
 * breakdown, so the number on screen before submitting is the number the server
 * will charge.
 */

type Line = {
  variantId: number;
  productName: string;
  color: string;
  size: string;
  qty: number;
  unitPriceCents: number;
  madeToMeasure: boolean;
};

type Props = {
  locale: Locale;
  tier: MembershipTier;
  lines: Line[];
  formId: string;
};

export default function CheckoutSummary({ locale, tier, lines, formId }: Props) {
  const [governorate, setGovernorate] = useState('Cairo');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'atelier'>('cod');

  useEffect(() => {
    const form = document.getElementById(formId);
    if (!form) return;
    const read = () => {
      const select = form.querySelector<HTMLSelectElement>('[name="governorate"]');
      const paid = form.querySelector<HTMLInputElement>('[name="paymentMethod"]:checked');
      if (select?.value) setGovernorate(select.value);
      const method = paid?.value;
      if (method === 'cod' || method === 'bank_transfer' || method === 'atelier') setPaymentMethod(method);
    };
    read();
    form.addEventListener('change', read);
    return () => form.removeEventListener('change', read);
  }, [formId]);

  const totals = computeTotals({
    lines: lines.map((line) => ({
      unitPriceCents: line.unitPriceCents,
      qty: line.qty,
      eligibleForDiscount: !line.madeToMeasure,
    })),
    tier,
    governorate,
    paymentMethod,
  });

  return (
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
      {totals.discountCents > 0 ? (
        <div className="mt-1 flex justify-between text-sm text-brass">
          <span>{t(locale, 'cart.discount')}</span>
          <span>−{formatMoney(totals.discountCents, locale)}</span>
        </div>
      ) : null}
      <div className="mt-1 flex justify-between text-sm">
        <span className="text-ink/60">{t(locale, 'cart.shipping')}</span>
        <span>{totals.shippingCents === 0 ? formatMoney(0, locale) : formatMoney(totals.shippingCents, locale)}</span>
      </div>
      {totals.codFeeCents > 0 ? (
        <div className="mt-1 flex justify-between text-sm">
          <span className="text-ink/60">{t(locale, 'cart.cod')}</span>
          <span>{formatMoney(totals.codFeeCents, locale)}</span>
        </div>
      ) : null}
      <div className="mt-3 flex justify-between border-t border-stone pt-3 text-sm font-medium">
        <span>{t(locale, 'cart.total')}</span>
        <span>{formatMoney(totals.totalCents, locale)}</span>
      </div>
      <p className="mt-2 text-[11px] text-ink/45">
        {t(locale, 'cart.vat')}: {formatMoney(totals.vatPortionCents, locale)}
      </p>
    </aside>
  );
}
