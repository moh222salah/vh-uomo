import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Photo from '@/components/Photo';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import MemberCard3D from '@/components/MemberCard3D';
import Icon from '@/components/Icon';
import HeroBackdrop from '@/components/HeroBackdrop';
import MaisonShowcase from '@/components/MaisonShowcase';
import MaisonPicture from '@/components/MaisonPicture';
import { maison } from '@/lib/maison';
import { Faq, GroomFabricsReviews } from '@/components/HomeExtras';
import StagesMaking from '@/components/StagesMaking';
import { photos, studioPhotos } from '@/lib/imagery';
import { formatMoney } from '@/lib/money';
import { FREE_SHIPPING_THRESHOLD_CENTS } from '@/lib/pricing';
import { RETURN_WINDOW_DAYS } from '@/lib/returns';
import { listCollections, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';
import { contentText, pageSeoCopy, publishedContent } from '@/lib/content';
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
  const ar = locale === 'ar';
  const freeFrom = formatMoney(FREE_SHIPPING_THRESHOLD_CENTS, locale);
  const tx = await contentText(locale);
  const published = await publishedContent();
  const address = published['visit.address']?.[locale];
  const hours = published['visit.hours']?.[locale];
  const map = published['visit.map']?.[locale];
  const collections = await listCollections();
  // Two rows of four on desktop; featured pieces come first.
  const pieces = await listProducts({ limit: 8 });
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
        <div className="shell pointer-events-none relative grid items-end gap-10 pb-14 pt-[clamp(8rem,calc(100svh-31rem),25rem)] md:grid-cols-[1.15fr_0.85fr] md:pb-24 md:pt-24">
          <div className="pointer-events-auto">
            <div className="hero-rise">
              <div className="flex items-center gap-4">
                <span className="h-px w-12 bg-brass" aria-hidden />
                <p className="eyebrow">{tx('home.hero.eyebrow')}</p>
              </div>
            </div>
            <h1 className={`mt-4 max-w-[22ch] text-[min(11.5vw,6.4svh)] font-light md:mt-7 md:text-[5.4rem] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[0.95] max-md:min-h-[4lh]'}`}>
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
              <p className="mt-4 max-w-md md:mt-7 text-[0.95rem] leading-relaxed text-ink/65">{tx('home.hero.body')}</p>
            </div>
            <div className="hero-rise">
              <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-10 md:gap-4">
                <Link href="/المجموعات" className="btn">{tx('home.hero.cta')}</Link>
                <Link href="/الأتيليه" className="btn btn-ghost">{tx('home.hero.secondary')}</Link>
              </div>
            </div>
            <div className="hero-rise">
              <dl className="mt-12 hidden md:grid grid-cols-3 gap-4 border-t border-stone pt-6 text-[10px] uppercase tracking-[0.2em] text-ink/50">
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

      <section className="border-b border-stone bg-mist/30" aria-label={locale === 'ar' ? 'التوصيل والإرجاع والدفع' : 'Delivery, returns and payment'}>
        <ul className="shell trust-strip">
          {(
            [
              ['tape', ar ? 'قياس بموعد مسبق' : 'Fittings by appointment', ar ? 'مقاساتك محفوظة في ملفك' : 'Measurements kept on file', '/الأتيليه'],
              ['case', ar ? 'توصيل مجاني' : 'Free delivery', ar ? `للطلبات من ${freeFrom}` : `On orders from ${freeFrom}`, '/السلة'],
              ['return', ar ? `إرجاع خلال ${RETURN_WINDOW_DAYS} يومًا` : `${RETURN_WINDOW_DAYS}-day returns`, ar ? 'تعرّف على الشروط' : 'See the conditions', '/الإرجاع'],
              ['ring', ar ? 'طرق دفع مرنة' : 'Ways to pay', ar ? 'عند الاستلام، تحويل بنكي، أو في الأتيليه' : 'On delivery, bank transfer or at the atelier', '/السلة'],
            ] as const
          ).map(([icon, title, note, href]) => (
            <li key={icon}>
              <Link href={href}>
                <Icon name={icon} className="h-7 w-7 shrink-0 text-brass" />
                <span>
                  <b>{title}</b>
                  <small>{note}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell py-20">
        <Reveal>
          <p className="eyebrow">{tx('home.occasions.eyebrow')}</p>
          <h2 className="mt-4 max-w-[26ch] text-3xl md:text-[2.6rem]">{tx('home.occasions.title')}</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {(
            [
              ['wedding', 'ivory', 'occasion-wear'],
              ['blacktie', 'midnight', 'evening'],
              ['boardroom', 'dove', 'formal-suits'],
              ['evening', 'velvet', 'evening'],
            ] as const
          ).map(([key, render, slug], index) => (
            <Reveal key={key} delay={index * 70}>
              <Link href={collections.some((c) => c.slug === slug) ? `/المجموعات/${slug}` : '/المجموعات'} className="occasion keep-dark">
                <Photo photo={studioPhotos[render]} alt="" sizes="(min-width: 1024px) 25vw, 50vw" />
                <span className="occasion-copy">
                  <h3 className="text-lg md:text-xl">{tx(`occ.${key}.name`)}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink/70 max-sm:hidden">{tx(`occ.${key}.body`)}</p>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-ink/50">{t(locale, 'maison.illustrative')}</p>
        <nav aria-label={t(locale, 'nav.collections')} className="mt-8 flex flex-wrap gap-3">
          {collections.map((collection) => (
            <Link key={collection.slug} href={`/المجموعات/${collection.slug}`} className="store-chip">
              {pick(collection as unknown as Record<string, unknown>, 'name', locale)}
            </Link>
          ))}
        </nav>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">{t(locale, 'nav.collections')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{tx('home.collections.title')}</h2>
          </Reveal>
          <Link href="/المجموعات" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>

        <p className="mt-8 text-[10px] uppercase tracking-[0.34em] text-ink/40">{tx('home.rail.caption')}</p>
        <div className="rail-grid rail-rows mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {pieces.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 70}>
              <ProductCard product={product} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      <MaisonShowcase locale={locale} />

      <section className="relative border-y border-stone bg-mist/30">
        <div className="shell py-16 md:py-20">
          <Reveal>
            <p className="eyebrow">{t(locale, 'stages.eyebrow')}</p>
            <h2 className="mt-4 max-w-[24ch] text-3xl md:text-[2.6rem]">{t(locale, 'stages.title')}</h2>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-sm leading-relaxed text-ink/60">{tx('home.atelier.body')}</p>
              <Link href="/الأتيليه" className="btn">{t(locale, 'stages.cta')}</Link>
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

      <GroomFabricsReviews locale={locale} />

      <section className="shell py-16 md:py-20">
          <Reveal className="home-panel prive-panel keep-dark mx-auto w-full max-w-3xl">
            <div className="home-panel-body">
              <p className="eyebrow">{t(locale, 'nav.prive')}</p>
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
      </section>

      <section className="maison-band border-t border-stone">
        <div className="maison-band-bg" aria-hidden>
          <MaisonPicture image={maison['maison-showroom']} locale={locale} sizes="100vw" />
        </div>
        <div className="shell relative flex flex-wrap items-center justify-between gap-6 py-20">
          <Reveal>
            <p className="eyebrow">{t(locale, 'maison.band.note')}</p>
            <h2 className="mt-4 max-w-[20ch] text-3xl md:text-[2.6rem]">{t(locale, 'maison.band.title')}</h2>
            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-ink/55">{address ?? t(locale, 'home.fact.address')} · {hours ?? t(locale, 'footer.hours')}</p>
          </Reveal>
          <Reveal delay={90}>
            <div className="flex flex-wrap gap-3">
              <Link href="/الأتيليه" className="btn">{t(locale, 'stages.cta')}</Link>
              {map && (
                <a href={map} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{ar ? 'الموقع على الخريطة' : 'Open the map'}</a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <Faq locale={locale} />
    </div>
  );
}
