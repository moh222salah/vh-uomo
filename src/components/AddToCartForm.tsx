'use client';

import { useMemo, useState } from 'react';
import { addToCartAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { formatMoney } from '@/lib/money';
import { t } from '@/lib/strings';
import type { Locale } from '@/lib/types';

export interface PickerVariant {
  id: number;
  size: string;
  colorEn: string;
  colorAr: string;
  colorHex: string;
  stock: number;
  sku: string;
}

export default function AddToCartForm({
  variants,
  priceCents,
  locale,
  sizeGuide,
}: {
  variants: PickerVariant[];
  priceCents: number;
  locale: Locale;
  sizeGuide?: React.ReactNode;
}) {
  const colours = useMemo(() => {
    const map = new Map<string, { colorEn: string; colorAr: string; colorHex: string }>();
    for (const variant of variants) {
      if (!map.has(variant.colorEn)) {
        map.set(variant.colorEn, { colorEn: variant.colorEn, colorAr: variant.colorAr, colorHex: variant.colorHex });
      }
    }
    return [...map.values()];
  }, [variants]);

  const [colour, setColour] = useState(colours[0]?.colorEn ?? '');
  const sizes = variants.filter((variant) => variant.colorEn === colour);
  const firstInStock = sizes.find((variant) => variant.stock > 0) ?? sizes[0];
  const [size, setSize] = useState<number>(firstInStock?.id ?? 0);
  const [qty, setQty] = useState(1);

  const selected = variants.find((variant) => variant.id === size) ?? firstInStock;
  const soldOut = !selected || selected.stock <= 0;

  function chooseColour(name: string) {
    setColour(name);
    const next = variants.find((variant) => variant.colorEn === name && variant.stock > 0) ?? variants.find((variant) => variant.colorEn === name);
    setSize(next?.id ?? 0);
    setQty(1);
  }

  return (
    <form action={addToCartAction} className="mt-6 space-y-5">
      <input type="hidden" name="variantId" value={selected?.id ?? ''} />
      <input type="hidden" name="qty" value={qty} />

      <div>
        <div className="label">{t(locale, 'product.colour')}</div>
        <div className="flex items-center gap-3">
          {colours.map((item) => (
            <button
              key={item.colorEn}
              type="button"
              onClick={() => chooseColour(item.colorEn)}
              className="swatch"
              data-selected={item.colorEn === colour}
              style={{ background: item.colorHex }}
              title={locale === 'ar' ? item.colorAr : item.colorEn}
              aria-label={locale === 'ar' ? item.colorAr : item.colorEn}
            />
          ))}
          <span className="text-xs text-ink/60">
            {colour ? (locale === 'ar' ? colours.find((c) => c.colorEn === colour)?.colorAr : colour) : ''}
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="label">{t(locale, 'product.size')}</div>
          {sizeGuide}
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => setSize(variant.id)}
              disabled={variant.stock <= 0}
              data-selected={variant.id === size}
              className="size-option min-w-12 border border-stone px-3 py-2 text-xs tracking-widest disabled:cursor-not-allowed disabled:opacity-40 data-[selected=true]:border-ink data-[selected=true]:bg-ink data-[selected=true]:text-ivory"
            >
              {variant.size}
            </button>
          ))}
        </div>
        {selected ? (
          <p className="mt-2 text-xs text-ink/60">
            {selected.stock === 0
              ? t(locale, 'product.soldOut')
              : selected.stock <= 2
                ? `${t(locale, 'product.lowStock')} · ${selected.stock} ${t(locale, 'product.stock')}`
                : `${selected.stock} ${t(locale, 'product.stock')}`}
            <span className="ms-3 text-ink/35" dir="ltr">{selected.sku}</span>
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-4">
        <label className="label mb-0" htmlFor="qty">{locale === 'ar' ? 'الكمية' : 'Quantity'}</label>
        <select
          id="qty"
          value={qty}
          onChange={(event) => setQty(Number(event.target.value))}
          className="field w-20"
          disabled={soldOut}
        >
          {Array.from({ length: Math.max(1, Math.min(5, selected?.stock ?? 1)) }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
        <span className="text-sm text-brass">{formatMoney(priceCents * qty, locale)}</span>
      </div>

      <SubmitButton pendingLabel="…">{soldOut ? t(locale, 'product.soldOut') : t(locale, 'product.add')}</SubmitButton>
    </form>
  );
}
