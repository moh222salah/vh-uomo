import { describe, expect, it } from 'vitest';
import {
  COD_FEE_CENTS, FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_BANDS, computeTotals, shippingZone, subtotalOf,
} from '@/lib/pricing';

const line = (unitPriceCents: number, qty = 1, eligibleForDiscount = true) => ({ unitPriceCents, qty, eligibleForDiscount });

describe('shipping zones', () => {
  it('maps Cairo and Giza to the same-day band', () => {
    expect(shippingZone('Cairo')).toBe('cairo');
    expect(shippingZone('Giza')).toBe('cairo');
    expect(shippingZone('القاهرة')).toBe('cairo');
  });

  it('maps Alexandria to delta and Aswan to upper', () => {
    expect(shippingZone('Alexandria')).toBe('delta');
    expect(shippingZone('Aswan')).toBe('upper');
    expect(shippingZone('South Sinai')).toBe('remote');
  });

  it('falls back to delta for an unknown governorate', () => {
    expect(shippingZone('Atlantis')).toBe('delta');
  });
});

describe('computeTotals', () => {
  it('sums lines and adds delivery for a small order', () => {
    const totals = computeTotals({ lines: [line(560_000, 1)], tier: 'none', governorate: 'Cairo', paymentMethod: 'bank_transfer' });
    expect(totals.subtotalCents).toBe(560_000);
    expect(totals.discountCents).toBe(0);
    expect(totals.shippingCents).toBe(SHIPPING_BANDS.cairo.cents);
    expect(totals.totalCents).toBe(560_000 + SHIPPING_BANDS.cairo.cents);
  });

  it('applies the Prive tier discount to ready-to-wear only', () => {
    const totals = computeTotals({
      lines: [line(1_000_000, 1, true), line(4_200_000, 1, false)],
      tier: 'gold',
      governorate: 'Cairo',
      paymentMethod: 'bank_transfer',
    });
    expect(totals.discountCents).toBe(70_000);
    expect(totals.subtotalCents).toBe(5_200_000);
    expect(totals.totalCents).toBe(5_130_000);
  });

  it('drops delivery above the free-shipping threshold', () => {
    const totals = computeTotals({ lines: [line(FREE_SHIPPING_THRESHOLD_CENTS)], tier: 'none', governorate: 'Aswan', paymentMethod: 'bank_transfer' });
    expect(totals.shippingCents).toBe(0);
  });

  it('charges the cash-on-delivery fee only for COD', () => {
    const cod = computeTotals({ lines: [line(500_000)], tier: 'none', governorate: 'Cairo', paymentMethod: 'cod' });
    const transfer = computeTotals({ lines: [line(500_000)], tier: 'none', governorate: 'Cairo', paymentMethod: 'bank_transfer' });
    expect(cod.codFeeCents).toBe(COD_FEE_CENTS);
    expect(transfer.codFeeCents).toBe(0);
    expect(cod.totalCents - transfer.totalCents).toBe(COD_FEE_CENTS);
  });

  it('never charges delivery for atelier collection', () => {
    const totals = computeTotals({ lines: [line(200_000)], tier: 'none', governorate: 'Cairo', paymentMethod: 'atelier' });
    expect(totals.shippingCents).toBe(0);
  });

  it('reports the VAT contained in the total', () => {
    const totals = computeTotals({ lines: [line(1_140_000)], tier: 'none', governorate: 'Cairo', paymentMethod: 'atelier' });
    expect(totals.totalCents).toBe(1_140_000);
    expect(totals.vatPortionCents).toBe(140_000);
  });

  it('keeps the subtotal equal to the sum of the lines', () => {
    const lines = [line(320_000, 3), line(210_000, 1), line(4_200_000, 1, false)];
    expect(subtotalOf(lines)).toBe(320_000 * 3 + 210_000 + 4_200_000);
  });
});
