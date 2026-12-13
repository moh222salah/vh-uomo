import Link from 'next/link';
import MaisonPicture from '@/components/MaisonPicture';
import Reveal from '@/components/Reveal';
import { maison, type MaisonName } from '@/lib/maison';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

const TILES: MaisonName[] = ['maison-dome', 'maison-hall', 'maison-showroom'];

/**
 * The house as an editorial spread: one wide frame, three smaller ones. Every frame
 * carries the "artist's impression" label, because these are renders, not a premises.
 */
export default function MaisonShowcase({ locale }: { locale: Locale }) {
  const wide = maison['maison-skyline'];
  return (
    <section className="shell py-20" aria-labelledby="maison-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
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

      <Reveal delay={60} className="mt-12">
        <figure className="maison-frame maison-frame-wide">
          <MaisonPicture image={wide} locale={locale} sizes="(min-width: 1344px) 1264px, 92vw" />
          <span className="maison-badge">{t(locale, 'maison.illustrative')}</span>
          <figcaption className="maison-caption">
            <span className="numeral text-brass">01</span>
            <span>{wide.caption[locale]}</span>
          </figcaption>
        </figure>
      </Reveal>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {TILES.map((name, index) => {
          const image = maison[name];
          return (
            <Reveal key={name} delay={index * 90}>
              <figure className="maison-frame">
                <MaisonPicture image={image} locale={locale} sizes="(min-width: 768px) 30vw, 92vw" />
                <span className="maison-badge">{t(locale, 'maison.illustrative')}</span>
                <figcaption className="maison-caption">
                  <span className="numeral text-brass">{String(index + 2).padStart(2, '0')}</span>
                  <span>{image.caption[locale]}</span>
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
