import Link from 'next/link';
import Photo from '@/components/Photo';
import ProductCard from '@/components/ProductCard';
import { collectionPhoto, photos } from '@/lib/imagery';
import { listCollections, listProducts } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';

export default async function HomePage() {
  const locale = await getLocale();
  const collections = await listCollections();
  const featured = await listProducts({ featured: true, limit: 4 });

  return (
    <div>
      <section className="border-b border-stone bg-mist/40">
        <div className="shell grid gap-10 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div>
            <p className="eyebrow">{t(locale, 'home.hero.eyebrow')}</p>
            <h1 className="mt-5 max-w-xl text-4xl leading-[1.08] md:text-6xl">{t(locale, 'home.hero.title')}</h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/70">{t(locale, 'home.hero.body')}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/collections" className="btn">{t(locale, 'home.hero.cta')}</Link>
              <Link href="/atelier" className="btn btn-ghost">{t(locale, 'home.hero.secondary')}</Link>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden border border-stone bg-mist">
            <Photo
              photo={photos['hero-fitting']}
              alt={photos['hero-fitting'].alt[locale]}
              sizes="(min-width: 768px) 44vw, 92vw"
              priority
            />
            <div className="absolute inset-x-4 bottom-4 border border-white/50 bg-[#fffdf9]/92 px-5 py-4 text-center backdrop-blur-sm">
              <div className="font-display text-4xl tracking-[0.22em]">VH</div>
              <div className="mt-1 text-[9px] uppercase tracking-[0.45em] text-brass">Maison Prive</div>
              <p className="mx-auto mt-3 max-w-[16rem] text-[11px] leading-relaxed text-ink/60">
                {t(locale, 'brand.tagline')} · Est. 2014
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-16">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-2xl md:text-3xl">{t(locale, 'home.collections.title')}</h2>
          <Link href="/collections" className="text-[11px] uppercase tracking-[0.22em] text-brass hover:text-ink">
            {t(locale, 'collections.title')} →
          </Link>
        </div>
        <div className="mt-8 grid gap-px border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-4">
          {collections.slice(0, 4).map((collection) => (
            <Link
              key={collection.slug}
              href={`/collections/${collection.slug}`}
              className="group bg-ivory transition hover:bg-mist"
            >
              <div className="aspect-[3/2] overflow-hidden border-b border-stone">
                <Photo
                  photo={collectionPhoto(collection.slug)}
                  alt={collectionPhoto(collection.slug).alt[locale]}
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                />
              </div>
              <div className="p-6">
                <div className="eyebrow">{String(collection.position + 1).padStart(2, '0')}</div>
                <h3 className="mt-3 text-lg">{pick(collection as unknown as Record<string, unknown>, 'name', locale)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/60">
                  {pick(collection as unknown as Record<string, unknown>, 'tagline', locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell pb-16">
        <h2 className="text-2xl md:text-3xl">{t(locale, 'home.edit.title')}</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </section>

      <section className="border-y border-stone bg-mist/30">
        <div className="shell grid gap-10 py-16 md:grid-cols-2">
          <div>
            <p className="eyebrow">{t(locale, 'home.atelier.title')}</p>
            <h2 className="mt-4 text-2xl md:text-3xl">{t(locale, 'atelier.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{t(locale, 'home.atelier.body')}</p>
            <Link href="/atelier" className="mt-6 inline-block text-[11px] uppercase tracking-[0.22em] text-brass hover:text-ink">
              {t(locale, 'home.hero.secondary')} →
            </Link>
          </div>
          <div>
            <p className="eyebrow">{t(locale, 'home.prive.title')}</p>
            <h2 className="mt-4 text-2xl md:text-3xl">{t(locale, 'prive.title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{t(locale, 'home.prive.body')}</p>
            <ul className="mt-5 space-y-2 text-xs text-ink/70">
              <li>· {t(locale, 'prive.tier.silver')}</li>
              <li>· {t(locale, 'prive.tier.gold')}</li>
              <li>· {t(locale, 'prive.tier.noir')}</li>
            </ul>
            <Link href="/prive" className="mt-6 inline-block text-[11px] uppercase tracking-[0.22em] text-brass hover:text-ink">
              {t(locale, 'home.prive.cta')} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
