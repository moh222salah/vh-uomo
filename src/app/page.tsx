import Link from 'next/link';
import Photo from '@/components/Photo';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { collectionPhoto, photos } from '@/lib/imagery';
import { listCollections, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';

const STAGES = [1, 2, 3, 4, 5] as const;

export default async function HomePage() {
  const locale = await getLocale();
  const collections = await listCollections();
  const featured = await listProducts({ featured: true, limit: 4 });
  const hero = photos['hero-fitting'];
  const ticker = t(locale, 'home.ticker');

  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone">
        <div className="shell grid items-end gap-10 pb-14 pt-14 md:grid-cols-[1.15fr_0.85fr] md:pb-20 md:pt-20">
          <div>
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="h-px w-12 bg-brass" aria-hidden />
                <p className="eyebrow">{t(locale, 'home.hero.eyebrow')}</p>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <h1 className="mt-7 max-w-[22ch] text-[13vw] font-light leading-[0.92] md:text-[5.4rem]">
                {t(locale, 'home.hero.title')}
              </h1>
            </Reveal>
            <Reveal delay={180}>
              <p className="mt-7 max-w-md text-[0.95rem] leading-relaxed text-ink/65">{t(locale, 'home.hero.body')}</p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/collections" className="btn">{t(locale, 'home.hero.cta')}</Link>
                <Link href="/atelier" className="btn btn-ghost">{t(locale, 'home.hero.secondary')}</Link>
              </div>
            </Reveal>
            <Reveal delay={340}>
              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-stone pt-6 text-[10px] uppercase tracking-[0.2em] text-ink/50">
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.cairo')}</dt>
                  <dd className="mt-1.5 text-brass">30.0450 N</dd>
                </div>
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.mtm')}</dt>
                  <dd className="mt-1.5 text-brass">22</dd>
                </div>
                <div>
                  <dt className="text-ink/40">{t(locale, 'home.fact.since')}</dt>
                  <dd className="mt-1.5 text-brass">2014</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal delay={140} className="relative">
            <div className="zoom-frame relative aspect-[4/5] overflow-hidden border border-stone">
              <Photo photo={hero} alt={hero.alt[locale]} sizes="(min-width: 768px) 42vw, 92vw" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[9px] uppercase tracking-[0.4em] text-brass">Maison Prive</p>
                <p className="mt-2 font-display text-2xl leading-tight text-ink">VH Uomo</p>
                <p className="mt-1 text-[11px] text-ink/60">{t(locale, 'brand.tagline')}</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="overflow-hidden border-t border-stone bg-mist/50 py-3">
          <div className="marquee-track" aria-hidden>
            <span className="whitespace-pre text-[10px] uppercase tracking-[0.42em] text-ink/35">{ticker.repeat(3)}</span>
            <span className="whitespace-pre text-[10px] uppercase tracking-[0.42em] text-ink/35">{ticker.repeat(3)}</span>
          </div>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">01 — {t(locale, 'nav.collections')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.collections.title')}</h2>
          </Reveal>
          <Link href="/collections" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {collections.slice(0, 4).map((collection, index) => {
            const photo = collectionPhoto(collection.slug);
            return (
              <Reveal key={collection.slug} delay={index * 80}>
                <Link href={`/collections/${collection.slug}`} className="group block">
                  <div className="zoom-frame relative aspect-[4/3] overflow-hidden border border-stone">
                    <Photo photo={photo} alt={photo.alt[locale]} sizes="(min-width: 640px) 44vw, 92vw" />
                  </div>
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

      <section className="border-y border-stone bg-mist/30">
        <div className="shell py-20">
          <div className="grid gap-12 md:grid-cols-[0.85fr_1.15fr]">
            <div>
              <Reveal>
                <p className="eyebrow">02 — {t(locale, 'stages.eyebrow')}</p>
                <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'stages.title')}</h2>
                <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink/60">{t(locale, 'stages.body')}</p>
                <Link href="/atelier" className="btn btn-ghost mt-8">{t(locale, 'stages.cta')}</Link>
              </Reveal>
            </div>
            <ol className="divide-y divide-stone border-t border-stone">
              {STAGES.map((n, index) => (
                <Reveal key={n} delay={index * 70}>
                  <li className="group flex gap-5 py-6 md:gap-8">
                    <span className="numeral mt-1 w-8 shrink-0 text-sm text-brass">{String(n).padStart(2, '0')}</span>
                    <div>
                      <h3 className="text-xl transition-colors group-hover:text-brass">{t(locale, `stage.${n}.name`)}</h3>
                      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink/55">{t(locale, `stage.${n}.body`)}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow">03 — {t(locale, 'home.edit.title')}</p>
            <h2 className="mt-4 text-3xl md:text-[2.6rem]">{t(locale, 'home.edit.title')}</h2>
          </Reveal>
          <Link href="/collections" className="navlink text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-stone">
        <div className="shell grid gap-px py-0 md:grid-cols-2">
          <Reveal className="py-16 md:pe-12">
            <p className="eyebrow">04 — {t(locale, 'nav.atelier')}</p>
            <h2 className="mt-4 text-3xl">{t(locale, 'atelier.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'home.atelier.body')}</p>
            <Link href="/atelier" className="mt-7 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'home.hero.secondary')} →
            </Link>
          </Reveal>
          <Reveal delay={90} className="border-t border-stone py-16 md:border-s md:border-t-0 md:ps-12">
            <p className="eyebrow">05 — {t(locale, 'nav.prive')}</p>
            <h2 className="mt-4 text-3xl">{t(locale, 'prive.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">{t(locale, 'home.prive.body')}</p>
            <ul className="mt-5 space-y-2 text-xs uppercase tracking-[0.16em] text-ink/55">
              <li>— {t(locale, 'prive.tier.silver')}</li>
              <li>— {t(locale, 'prive.tier.gold')}</li>
              <li>— {t(locale, 'prive.tier.noir')}</li>
            </ul>
            <Link href="/prive" className="mt-7 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'home.prive.cta')} →
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-stone bg-mist/40">
        <div className="shell flex flex-wrap items-center justify-between gap-6 py-14">
          <Reveal>
            <h2 className="text-2xl md:text-[2rem]">{t(locale, 'atelier.title')}</h2>
            <p className="mt-2 text-xs uppercase tracking-[0.22em] text-ink/45">{t(locale, 'home.fact.cairo')} · {t(locale, 'footer.hours')}</p>
          </Reveal>
          <Reveal delay={90}>
            <Link href="/atelier" className="btn">{t(locale, 'stages.cta')}</Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
