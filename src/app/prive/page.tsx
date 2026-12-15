import type { Metadata } from 'next';
import Tilt from '@/components/Tilt';
import PriveForm from '@/components/PriveForm';
import { TIER_DISCOUNT, TIER_THRESHOLDS } from '@/lib/membership';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import type { MembershipTier } from '@/lib/types';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { pageSeoCopy } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = await pageSeoCopy('/prive', locale);
  const photo = sectionPhoto('accessories-watch');
  return pageMetadata({
    internal: '/prive',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

const TIERS: Array<{ tier: MembershipTier; label: string }> = [
  { tier: 'silver', label: 'prive.tier.silver' },
  { tier: 'gold', label: 'prive.tier.gold' },
  { tier: 'noir', label: 'prive.tier.noir' },
];

export default async function PrivePage() {
  const locale = await getLocale();
  return (
    <div className="page-hero shell py-14">
      <div className="hero-aurora" aria-hidden />
      <p className="eyebrow relative">{t(locale, 'home.prive.title')}</p>
      <h1 className="gradient-text relative mt-4 text-4xl md:text-6xl">{t(locale, 'prive.title')}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/70">{t(locale, 'home.prive.body')}</p>

      <div className="relative mt-10 grid gap-4 md:grid-cols-3">
        {TIERS.map(({ tier, label }) => {
          const threshold = TIER_THRESHOLDS.find((band) => band.tier === tier);
          return (
            <Tilt key={tier}>
            <div className="tier-card p-6">
              <div className="eyebrow">{t(locale, label)}</div>
              <p className="mt-3 text-2xl">{Math.round(TIER_DISCOUNT[tier] * 100)}%</p>
              <p className="mt-2 text-xs text-ink/60">
                {t(locale, 'prive.from')} {formatMoney(threshold?.lifetimeCents ?? 0, locale)} {t(locale, 'prive.lifetime')}
              </p>
              <ul className="mt-4 space-y-2 text-xs text-ink/70">
                <li>· {t(locale, 'prive.point.fittings')}</li>
                <li>· {t(locale, 'prive.point.early')}</li>
                <li>· {t(locale, 'prive.point.discount')}</li>
              </ul>
            </div>
            </Tilt>
          );
        })}
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-2xl">{t(locale, 'prive.request')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            {t(locale, 'prive.review')}
          </p>
        </div>
        <div className="card p-6">
          <PriveForm locale={locale} />
        </div>
      </div>
    </div>
  );
}
