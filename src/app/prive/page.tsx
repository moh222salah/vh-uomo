import type { Metadata } from 'next';
import PriveForm from '@/components/PriveForm';
import { TIER_DISCOUNT, TIER_THRESHOLDS } from '@/lib/membership';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import type { MembershipTier } from '@/lib/types';

export const metadata: Metadata = {
  title: 'VH Prive',
  description: 'VH Prive membership: private fittings, early access and a growing discount across the wardrobe.',
};

const TIERS: Array<{ tier: MembershipTier; label: string }> = [
  { tier: 'silver', label: 'prive.tier.silver' },
  { tier: 'gold', label: 'prive.tier.gold' },
  { tier: 'noir', label: 'prive.tier.noir' },
];

export default async function PrivePage() {
  const locale = await getLocale();
  return (
    <div className="shell py-14">
      <p className="eyebrow">{t(locale, 'home.prive.title')}</p>
      <h1 className="mt-4 text-3xl md:text-4xl">{t(locale, 'prive.title')}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/70">{t(locale, 'home.prive.body')}</p>

      <div className="mt-10 grid gap-px border border-stone bg-stone md:grid-cols-3">
        {TIERS.map(({ tier, label }) => {
          const threshold = TIER_THRESHOLDS.find((band) => band.tier === tier);
          return (
            <div key={tier} className="bg-ivory p-6">
              <div className="eyebrow">{t(locale, label)}</div>
              <p className="mt-3 text-2xl">{Math.round(TIER_DISCOUNT[tier] * 100)}%</p>
              <p className="mt-2 text-xs text-ink/60">
                From {formatMoney(threshold?.lifetimeCents ?? 0, locale)} lifetime
              </p>
              <ul className="mt-4 space-y-2 text-xs text-ink/70">
                <li>· Private fittings, by appointment</li>
                <li>· Early access to every drop</li>
                <li>· Ready-to-wear discount, made-to-measure excluded</li>
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-2xl">{t(locale, 'prive.request')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            Membership is reviewed by the maison. Existing clients are invited after their second commission.
          </p>
        </div>
        <div className="card p-6">
          <PriveForm locale={locale} />
        </div>
      </div>
    </div>
  );
}
