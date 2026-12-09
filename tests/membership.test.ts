import { describe, expect, it } from 'vitest';
import { TIER_DISCOUNT, nextTier, tierDiscount, tierForLifetimeSpend } from '@/lib/membership';

describe('VH Prive tiers', () => {
  it('keeps a new client at none', () => {
    expect(tierForLifetimeSpend(0)).toBe('none');
    expect(tierForLifetimeSpend(4_999_999)).toBe('none');
  });

  it('unlocks each band at its threshold', () => {
    expect(tierForLifetimeSpend(5_000_000)).toBe('silver');
    expect(tierForLifetimeSpend(15_000_000)).toBe('gold');
    expect(tierForLifetimeSpend(40_000_000)).toBe('noir');
    expect(tierForLifetimeSpend(99_000_000)).toBe('noir');
  });

  it('reports the discount per tier', () => {
    expect(tierDiscount('none')).toBe(0);
    expect(tierDiscount('silver')).toBe(TIER_DISCOUNT.silver);
    expect(tierDiscount('noir')).toBe(0.12);
  });

  it('names the next tier and stops at noir', () => {
    expect(nextTier('none')?.tier).toBe('silver');
    expect(nextTier('gold')?.tier).toBe('noir');
    expect(nextTier('noir')).toBeNull();
  });
});
