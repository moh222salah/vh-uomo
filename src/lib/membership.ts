import type { MembershipTier } from './types';

/** VH Prive discount per tier, applied to ready-to-wear only. */
export const TIER_DISCOUNT: Record<MembershipTier, number> = {
  none: 0,
  silver: 0.03,
  gold: 0.07,
  noir: 0.12,
};

/** Lifetime spend thresholds (VAT inclusive, in piastres) that unlock each tier. */
export const TIER_THRESHOLDS: Array<{ tier: MembershipTier; lifetimeCents: number }> = [
  { tier: 'noir', lifetimeCents: 40_000_000 },
  { tier: 'gold', lifetimeCents: 15_000_000 },
  { tier: 'silver', lifetimeCents: 5_000_000 },
];

export const TIER_ORDER: MembershipTier[] = ['none', 'silver', 'gold', 'noir'];

export function tierForLifetimeSpend(lifetimeCents: number): MembershipTier {
  for (const band of TIER_THRESHOLDS) {
    if (lifetimeCents >= band.lifetimeCents) return band.tier;
  }
  return 'none';
}

export function tierDiscount(tier: MembershipTier): number {
  return TIER_DISCOUNT[tier] ?? 0;
}

/** Next tier up and what it still costs to reach it, or null at the top. */
export function nextTier(tier: MembershipTier): { tier: MembershipTier; remainingCents: number } | null {
  const index = TIER_ORDER.indexOf(tier);
  const next = TIER_ORDER[index + 1];
  if (!next) return null;
  const band = TIER_THRESHOLDS.find((item) => item.tier === next);
  return band ? { tier: band.tier, remainingCents: band.lifetimeCents } : null;
}
