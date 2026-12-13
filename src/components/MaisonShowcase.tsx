import Link from 'next/link';
import Studio from '@/components/Studio';
import Reveal from '@/components/Reveal';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

/**
 * The house as a studio the visitor can browse. The section carries the "artist's impression"
 * label, because these are renders, not a premises or stock.
 */
export default function MaisonShowcase({ locale }: { locale: Locale }) {
  return (
    <section className="py-20" aria-labelledby="maison-title">
      <div className="shell flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <p className="eyebrow">{t(locale, 'maison.eyebrow')}</p>
          <h2 id="maison-title" className="mt-4 max-w-[22ch] text-3xl md:text-[2.6rem]">
            {t(locale, 'maison.title')}
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink/60">{t(locale, 'maison.body')}</p>
        </Reveal>
        <Reveal delay={90}>
          <Link href="/الأتيليه" className="btn btn-ghost">{t(locale, 'home.hero.secondary')}</Link>
        </Reveal>
      </div>

      <div className="mt-10">
        <Studio locale={locale} />
        <p className="shell mt-4 text-xs text-ink/50">{t(locale, 'maison.illustrative')}</p>
      </div>
    </section>
  );
}
