import type { Locale } from './types';

export const CURRENCY = 'EGP';
/** Egyptian standard VAT. Catalogue prices are VAT inclusive. */
export const VAT_RATE = 0.14;

const formatters: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-EG', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }),
  ar: new Intl.NumberFormat('ar-EG', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }),
};

export function formatMoney(cents: number, locale: Locale = 'en'): string {
  return formatters[locale].format(Math.round(cents) / 100);
}

/** VAT contained in a VAT-inclusive amount, rounded to the nearest piastre. */
export function vatPortion(inclusiveCents: number): number {
  return Math.round((inclusiveCents * VAT_RATE) / (1 + VAT_RATE));
}
