import { vatPortion } from './money';
import { tierDiscount } from './membership';
import type { MembershipTier, Totals } from './types';

export const FREE_SHIPPING_THRESHOLD_CENTS = 800_000; // 8,000 EGP
export const COD_FEE_CENTS = 2_500; // 25 EGP

/** Delivery bands by governorate, in piastres. */
export const SHIPPING_BANDS = {
  cairo: { cents: 12_000, days: 1 },
  delta: { cents: 15_000, days: 2 },
  upper: { cents: 18_000, days: 3 },
  remote: { cents: 22_000, days: 4 },
} as const;

export type ShippingZone = keyof typeof SHIPPING_BANDS;

const ZONES: Record<ShippingZone, string[]> = {
  cairo: ['cairo', 'giza', 'qalyubia', 'القاهرة', 'الجيزة', 'القليوبية'],
  delta: [
    'alexandria', 'dakahlia', 'sharqia', 'gharbia', 'menoufia', 'beheira', 'kafr el sheikh',
    'damietta', 'port said', 'ismailia', 'suez',
    'الإسكندرية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ',
    'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس',
  ],
  upper: [
    'fayoum', 'beni suef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan',
    'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان',
  ],
  remote: [
    'red sea', 'new valley', 'matrouh', 'north sinai', 'south sinai',
    'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
  ],
};

export function shippingZone(governorate: string): ShippingZone {
  const key = governorate.trim().toLowerCase();
  for (const [zone, names] of Object.entries(ZONES) as Array<[ShippingZone, string[]]>) {
    if (names.includes(key)) return zone;
  }
  return 'delta';
}

export interface PriceableLine {
  unitPriceCents: number;
  qty: number;
  /** Ready-to-wear counts toward the Prive discount; made-to-measure does not. */
  eligibleForDiscount: boolean;
}

export interface TotalsInput {
  lines: PriceableLine[];
  tier: MembershipTier;
  governorate: string;
  paymentMethod: 'cod' | 'bank_transfer' | 'atelier';
}

export function subtotalOf(lines: PriceableLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPriceCents * line.qty, 0);
}

export function computeTotals({ lines, tier, governorate, paymentMethod }: TotalsInput): Totals {
  const subtotalCents = subtotalOf(lines);
  const eligibleCents = lines
    .filter((line) => line.eligibleForDiscount)
    .reduce((sum, line) => sum + line.unitPriceCents * line.qty, 0);
  const discountCents = Math.round(eligibleCents * tierDiscount(tier));

  const zone = shippingZone(governorate);
  const band = SHIPPING_BANDS[zone];
  const afterDiscount = subtotalCents - discountCents;
  // Atelier collection is free: the client collects in person.
  const shippingCents =
    paymentMethod === 'atelier' || afterDiscount >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : band.cents;
  const codFeeCents = paymentMethod === 'cod' ? COD_FEE_CENTS : 0;
  const totalCents = afterDiscount + shippingCents + codFeeCents;

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    codFeeCents,
    totalCents,
    vatPortionCents: vatPortion(totalCents),
  };
}
