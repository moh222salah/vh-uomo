import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Photo from '@/components/Photo';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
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
import { contentText, pageSeoCopy } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

const STAGES = [1, 2, 3, 4, 5] as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = await pageSeoCopy('/', locale);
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
  const tx = await contentText(locale);
  const collections = await listCollections();
  const featured = await listProducts({ featured: true, limit: 4 });
  const hero = photos['hero-fitting'];
  // The accent starts at the second sentence of the headline, so changing the copy
  // moves the colour with it instead of leaving it pinned to a word count.
  const heroTitle = tx('home.hero.title');
  const sentenceBreak = heroTitle.indexOf('. ');
  const accentFrom = sentenceBreak === -1 ? Number.POSITIVE_INFINITY : heroTitle.slice(0, sentenceBreak + 1).split(' ').length;

  return (
    <div>
      <section className="keep-dark relative overflow-hidden border-b border-stone">
        <HeroBackdrop />
        <div className="hero-aurora" aria-hidden />
        <div className="shell pointer-events-none relative grid items-end gap-10 pb-14 pt-[25rem] md:grid-cols-[1.15fr_0.85fr] md:pb-24 md:pt-24">
          <div className="pointer-events-auto">
            <div className="hero-rise">
              <div className="flex items-center gap-4">
                <span className="h-px w-12 bg-brass" aria-hidden />
                <p className="eyebrow">{tx('home.hero.eyebrow')}</p>
              </div>
            </div>
            <h1 className={`mt-7 max-w-[22ch] text-[11.5vw] font-light md:text-[5.4rem] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[0.95] max-md:min-h-[4lh]'}`}>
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
            <div className="hero-rise">
              <p className="mt-7 max-w-md text-[0.95rem] leading-relaxed text-ink/65">{tx('home.hero.body')}</p>
            </div>
            <div className="hero-rise">
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/المجموعات" className="btn">{tx('home.hero.cta')}</Link>
                <Link href="/الأتيليه" className="btn btn-ghost">{tx('home.hero.secondary')}</Link>
              </div>
            </div>
            <div className="hero-rise">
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
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">01 — {t(locale, 'nav.collections')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{tx('home.collections.title')}</h2>
          </Reveal>
          <Link href="/المجموعات" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.slice(0, 5).map((collection, index) => {
            const photo = collectionPhoto(collection.slug);
            return (
              <Reveal key={collection.slug} delay={index * 80} className={index === 0 ? 'collection-lead sm:col-span-2 lg:row-span-2' : ''}>
                <Link href={`/المجموعات/${collection.slug}`} className="framed-card group">
                  <Tilt max={5}>
                    <div className="framed-media zoom-frame relative aspect-[4/3] overflow-hidden">
                      <Photo photo={photo} alt={photo.alt[locale]} sizes={index === 0 ? '(min-width: 1024px) 46vw, 92vw' : '(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 92vw'} />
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

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">02 — {t(locale, 'home.edit.title')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.edit.title')}</h2>
          </Reveal>
          <Link href="/المجموعات" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>
        <p className="mt-6 text-[10px] uppercase tracking-[0.34em] text-ink/40">{tx('home.rail.caption')}</p>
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
          <p className="eyebrow">{tx('home.occasions.eyebrow')}</p>
          <h2 className="mt-4 max-w-[26ch] text-3xl md:text-[2.6rem]">{tx('home.occasions.title')}</h2>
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
                <h3 className="mt-10 text-xl">{tx(`occ.${key}.name`)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/55">{tx(`occ.${key}.body`)}</p>
                <span className="occasion-arrow numeral text-brass">→</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <MaisonShowcase locale={locale} />

      <section className="relative border-y border-stone bg-mist/30">
        <div className="shell py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">03 — {t(locale, 'stages.eyebrow')}</p>
            <h2 className="mt-4 max-w-[24ch] text-3xl md:text-[2.6rem]">{t(locale, 'stages.title')}</h2>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'stages.body')}</p>
              <Link href="/الأتيليه" className="btn btn-ghost">{t(locale, 'stages.cta')}</Link>
            </div>
          </Reveal>
          <StagesMaking
            stages={STAGES.map((n) => ({ n, name: t(locale, `stage.${n}.name`), body: t(locale, `stage.${n}.body`) }))}
            alt={locale === 'ar' ? 'تصوّر فنّي لسموكن مخمل أسود على مانيكان في الاستوديو' : 'Illustration of a black velvet tuxedo on a form in the studio'}
            caption={t(locale, 'stages.eyebrow')}
            pauseLabel={locale === 'ar' ? 'إيقاف العرض التلقائي' : 'Pause tour'}
          />
        </div>
      </section>

      <section className="border-t border-stone">
        <div className="shell grid gap-6 py-16 md:grid-cols-2">
          <Reveal className="home-panel atelier-panel keep-dark">
            <div className="home-panel-body">
              <p className="eyebrow">04 — {t(locale, 'nav.atelier')}</p>
              <h2 className="mt-4 text-3xl">{t(locale, 'atelier.title')}</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{tx('home.atelier.body')}</p>
              <ol className="atelier-steps">
                {(locale === 'ar'
                  ? [['القياس', 'مرة واحدة ونحتفظ بها'], ['الباترون', 'يُقصّ على جسمك'], ['بروفتان', 'تعديل قبل الغرزة الأخيرة']]
                  : [['Measure', 'Taken once, kept on file'], ['Pattern', 'Cut on paper to your body'], ['Two fittings', 'Adjusted before the final stitch']]
                ).map(([title, note], index) => (
                  <li key={title}>
                    <span className="numeral">0{index + 1}</span>
                    <b>{title}</b>
                    <small>{note}</small>
                  </li>
                ))}
              </ol>
            </div>
            <Link href="/الأتيليه" className="btn home-panel-cta">{tx('home.hero.secondary')} →</Link>
          </Reveal>
          <Reveal delay={90} className="home-panel prive-panel keep-dark">
            <div className="home-panel-body">
              <p className="eyebrow">05 — {t(locale, 'nav.prive')}</p>
              <h2 className="mt-4 text-3xl">{t(locale, 'prive.title')}</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{tx('home.prive.body')}</p>
              <div className="mt-8">
                <MemberCard3D front={t(locale, 'prive.title')} back="VH Prive" hint={locale === 'ar' ? 'اضغط لتقليب البطاقة' : 'Tap to turn the card'} />
              </div>
              <ul className="tier-row">
                <li data-tier="silver" tabIndex={0}>{t(locale, 'prive.tier.silver')}</li>
                <li data-tier="gold" tabIndex={0}>{t(locale, 'prive.tier.gold')}</li>
                <li data-tier="noir" tabIndex={0}>{t(locale, 'prive.tier.noir')}</li>
              </ul>
            </div>
            <Link href="/بريفيه" className="btn home-panel-cta">{t(locale, 'home.prive.cta')} →</Link>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-stone bg-mist/30">
        <div className="shell py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">{tx('home.services.eyebrow')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{tx('home.services.title')}</h2>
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
                  <h3 className="mt-5 text-lg">{tx(`svc.${key}.name`)}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink/55">{tx(`svc.${key}.body`)}</p>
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
