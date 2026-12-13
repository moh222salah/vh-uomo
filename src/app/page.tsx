import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Photo from '@/components/Photo';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import Garment3D from '@/components/Garment3D';
import MemberCard3D from '@/components/MemberCard3D';
import Tilt from '@/components/Tilt';
import Icon from '@/components/Icon';
import HeroBackdrop from '@/components/HeroBackdrop';
import MaisonShowcase from '@/components/MaisonShowcase';
import MaisonPicture from '@/components/MaisonPicture';
import { maison } from '@/lib/maison';
import StagesMaking from '@/components/StagesMaking';
import { collectionPhoto, photoSrc, photoSrcSet, photos } from '@/lib/imagery';
import { listCollections, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';
import { pageMetadata } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

const STAGES = [1, 2, 3, 4, 5] as const;

const scrollHints = { en: 'Scroll to turn', ar: 'مرر للتدوير' };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/', locale);
  const photo = photos['hero-fitting'];
  return pageMetadata({
    internal: '/',
    locale,
    title: copy.title,
    documentTitle: { absolute: copy.title },
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const collections = await listCollections();
  const featured = await listProducts({ featured: true, limit: 4 });
  const hero = photos['hero-fitting'];
  // The accent starts at the second sentence of the headline, so changing the copy
  // moves the colour with it instead of leaving it pinned to a word count.
  const heroTitle = t(locale, 'home.hero.title');
  const sentenceBreak = heroTitle.indexOf('. ');
  const accentFrom = sentenceBreak === -1 ? Number.POSITIVE_INFINITY : heroTitle.slice(0, sentenceBreak + 1).split(' ').length;
  const ticker = t(locale, 'home.ticker');

  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone">
        <HeroBackdrop locale={locale} />
        {/* On a phone the rail of suits sits directly behind the headline, the paragraph and the
            call to action, so the backdrop gets a scrim there. From md up the copy has its own
            column and the backdrop can be seen at full strength. */}
        <div
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{ background: 'linear-gradient(to bottom, rgba(8,7,10,0.94) 0%, rgba(8,7,10,0.74) 45%, rgba(8,7,10,0.94) 100%)' }}
          aria-hidden
        />
        <div className="hero-aurora" aria-hidden />
        <div className="shell relative grid items-end gap-10 pb-14 pt-14 md:grid-cols-[1.15fr_0.85fr] md:pb-20 md:pt-20">
          <div>
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="h-px w-12 bg-brass" aria-hidden />
                <p className="eyebrow">{t(locale, 'home.hero.eyebrow')}</p>
              </div>
            </Reveal>
            <h1 className={`mt-7 max-w-[22ch] text-[13vw] font-light md:text-[5.4rem] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[0.95]'}`}>
              {heroTitle
                .split(' ')
                .map((word, index) => (
                  <Fragment key={index}>
                    <span className={`word-mask ${index >= accentFrom ? 'text-brass' : ''}`}>
                      <span className="word" style={{ ['--w' as string]: index }}>
                        {word}
                      </span>
                    </span>{' '}
                  </Fragment>
                ))}
            </h1>
            <Reveal delay={180}>
              <p className="mt-7 max-w-md text-[0.95rem] leading-relaxed text-ink/65">{t(locale, 'home.hero.body')}</p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/المجموعات" className="btn">{t(locale, 'home.hero.cta')}</Link>
                <Link href="/الأتيليه" className="btn btn-ghost">{t(locale, 'home.hero.secondary')}</Link>
              </div>
            </Reveal>
            <Reveal delay={340}>
              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-stone pt-6 text-[10px] uppercase tracking-[0.2em] text-ink/50">
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.cairo')}</dt>
                  <dd className="mt-1.5 text-brass">{t(locale, 'home.fact.address')}</dd>
                </div>
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.mtm')}</dt>
                  <dd className="mt-1.5 text-brass">{t(locale, 'home.fact.measurements')}</dd>
                </div>
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.atelier')}</dt>
                  <dd className="mt-1.5 text-brass">{t(locale, 'home.fact.appointment')}</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal delay={140} className="relative">
            <Tilt>
            <div className="showpiece relative aspect-[4/5] overflow-hidden border border-stone bg-ivory/55 shadow-[0_50px_120px_-40px_rgba(217,185,122,0.45)]">
              <Garment3D
                posterSrc={photoSrc(hero)}
                posterSrcSet={photoSrcSet(hero)}
                alt={hero.alt[locale]}
                className="absolute inset-0 h-full w-full"
                label={t(locale, 'hero.3d.label')}
                hint={t(locale, 'hero.3d.hint')}
              />
            </div>
            </Tilt>
          </Reveal>
        </div>

        <div className="overflow-hidden border-t border-stone bg-mist/50 py-3">
          <div className="marquee-track" aria-hidden>
            <span className="whitespace-pre text-[10px] uppercase tracking-[0.42em] text-ink/35">{ticker.repeat(3)}</span>
            <span className="whitespace-pre text-[10px] uppercase tracking-[0.42em] text-ink/35">{ticker.repeat(3)}</span>
          </div>
        </div>
      </section>

      <div className="outline-marquee overflow-hidden py-10" aria-hidden>
        <div className="marquee-track">
          <span>{ticker.repeat(2)}</span>
          <span>{ticker.repeat(2)}</span>
        </div>
      </div>

      <MaisonShowcase locale={locale} />

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">01 — {t(locale, 'nav.collections')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.collections.title')}</h2>
          </Reveal>
          <Link href="/المجموعات" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {collections.slice(0, 4).map((collection, index) => {
            const photo = collectionPhoto(collection.slug);
            return (
              <Reveal key={collection.slug} delay={index * 80}>
                <Link href={`/المجموعات/${collection.slug}`} className="group block">
                  <Tilt max={5}>
                    <div className="zoom-frame relative aspect-[4/3] overflow-hidden border border-stone">
                      <Photo photo={photo} alt={photo.alt[locale]} sizes="(min-width: 640px) 44vw, 92vw" />
                    </div>
                  </Tilt>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-stone pt-3">
                    <h3 className="text-lg transition-colors group-hover:text-brass">
                      {pick(collection as unknown as Record<string, unknown>, 'name', locale)}
                    </h3>
                    <span className="numeral text-[11px] text-brass">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-ink/55">
                    {pick(collection as unknown as Record<string, unknown>, 'tagline', locale)}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="relative border-y border-stone bg-mist/30">
        <div className="shell py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">02 — {t(locale, 'stages.eyebrow')}</p>
            <h2 className="mt-4 max-w-[24ch] text-3xl md:text-[2.6rem]">{t(locale, 'stages.title')}</h2>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'stages.body')}</p>
              <Link href="/الأتيليه" className="btn btn-ghost">{t(locale, 'stages.cta')}</Link>
            </div>
          </Reveal>
          <StagesMaking
            stages={STAGES.map((n) => ({ n, name: t(locale, `stage.${n}.name`), body: t(locale, `stage.${n}.body`) }))}
            posterSrc={photoSrc(hero)}
            posterSrcSet={photoSrcSet(hero)}
            alt={hero.alt[locale]}
            label={t(locale, 'hero.3d.label')}
            hint={scrollHints[locale]}
            caption={t(locale, 'stages.eyebrow')}
          />
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">03 — {t(locale, 'home.edit.title')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.edit.title')}</h2>
          </Reveal>
          <Link href="/المجموعات" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>
        <p className="mt-6 text-[10px] uppercase tracking-[0.34em] text-ink/40">{t(locale, 'home.rail.caption')}</p>
        <div className="rail-grid mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="shell py-20">
        <Reveal>
          <p className="eyebrow">{t(locale, 'home.occasions.eyebrow')}</p>
          <h2 className="mt-4 max-w-[26ch] text-3xl md:text-[2.6rem]">{t(locale, 'home.occasions.title')}</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['blacktie', 'moon'],
              ['wedding', 'ring'],
              ['boardroom', 'case'],
              ['evening', 'tie'],
            ] as const
          ).map(([key, icon], index) => (
            <Reveal key={key} delay={index * 70}>
              <Link href="/collections" className="occasion group">
                <Icon name={icon} className="h-11 w-11 text-brass" />
                <h3 className="mt-10 text-xl">{t(locale, `occ.${key}.name`)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/55">{t(locale, `occ.${key}.body`)}</p>
                <span className="occasion-arrow numeral text-brass">→</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-stone bg-mist/30">
        <div className="shell py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">{t(locale, 'home.services.eyebrow')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.services.title')}</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['fitting', 'tape', '/atelier'],
                ['mtm', 'scissors', '/atelier'],
                ['concierge', 'chat', null],
                ['returns', 'return', '/returns'],
              ] as const
            ).map(([key, icon, href], index) => {
              const inner = (
                <>
                  <span className="service-icon"><Icon name={icon} className="h-7 w-7" /></span>
                  <h3 className="mt-5 text-lg">{t(locale, `svc.${key}.name`)}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink/55">{t(locale, `svc.${key}.body`)}</p>
                </>
              );
              return (
                <Reveal key={key} delay={index * 70}>
                  {href ? (
                    <Link href={href} className="service group">{inner}</Link>
                  ) : (
                    <div className="service group">{inner}</div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-stone">
        <div className="shell grid gap-px py-0 md:grid-cols-2">
          <Reveal className="py-16 md:pe-12">
            <p className="eyebrow">04 — {t(locale, 'nav.atelier')}</p>
            <h2 className="mt-4 text-3xl">{t(locale, 'atelier.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'home.atelier.body')}</p>
            <Link href="/الأتيليه" className="mt-7 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'home.hero.secondary')} →
            </Link>
          </Reveal>
          <Reveal delay={90} className="border-t border-stone py-16 md:border-s md:border-t-0 md:ps-12">
            <p className="eyebrow">05 — {t(locale, 'nav.prive')}</p>
            <h2 className="mt-4 text-3xl">{t(locale, 'prive.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'home.prive.body')}</p>
            <div className="mt-8">
              <MemberCard3D front={t(locale, 'prive.title')} back="VH Prive" hint={locale === 'ar' ? 'اضغط لتقليب البطاقة' : 'Tap to turn the card'} />
            </div>
            <ul className="mt-8 space-y-2 text-xs uppercase tracking-[0.16em] text-ink/55">
              <li>— {t(locale, 'prive.tier.silver')}</li>
              <li>— {t(locale, 'prive.tier.gold')}</li>
              <li>— {t(locale, 'prive.tier.noir')}</li>
            </ul>
            <Link href="/بريفيه" className="mt-7 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'home.prive.cta')} →
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="maison-band border-t border-stone">
        <div className="maison-band-bg" aria-hidden>
          <MaisonPicture image={maison['maison-showroom']} locale={locale} sizes="100vw" />
        </div>
        <div className="shell relative flex flex-wrap items-center justify-between gap-6 py-20">
          <Reveal>
            <p className="eyebrow">{t(locale, 'maison.band.note')}</p>
            <h2 className="mt-4 max-w-[20ch] text-3xl md:text-[2.6rem]">{t(locale, 'maison.band.title')}</h2>
            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-ink/55">{t(locale, 'home.fact.address')} · {t(locale, 'footer.hours')}</p>
          </Reveal>
          <Reveal delay={90}>
            <Link href="/الأتيليه" className="btn">{t(locale, 'stages.cta')}</Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
