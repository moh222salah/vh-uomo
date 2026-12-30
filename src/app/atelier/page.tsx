import type { Metadata } from 'next';
import AppointmentForm from '@/components/AppointmentForm';
import { bookableDates, slotAvailability } from '@/lib/appointments';
import { getCurrentUser } from '@/lib/auth';
import { getProduct, listFabrics } from '@/lib/catalog';
import { getLocale, pick, t } from '@/lib/i18n';
import Photo from '@/components/Photo';
import { studioPhotos } from '@/lib/imagery';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { pageSeoCopy } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = await pageSeoCopy('/atelier', locale);
  const photo = sectionPhoto('atelier-workshop');
  return pageMetadata({
    internal: '/atelier',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

export default async function AtelierPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product: productSlug } = await searchParams;
  const locale = await getLocale();
  const user = await getCurrentUser();
  const [fabrics, referenced] = await Promise.all([listFabrics(), productSlug ? getProduct(productSlug) : Promise.resolve(null)]);
  const dates = await bookableDates();
  const availability: Record<string, Array<{ slot: string; remaining: number }>> = {};
  for (const date of dates) availability[date] = await slotAvailability(date);

  return (
    <div className="page-hero shell grid gap-12 py-14 md:grid-cols-[0.9fr_1.1fr]">
      <div className="hero-aurora" aria-hidden />
      <div>
        <p className="eyebrow">{t(locale, 'home.atelier.title')}</p>
        <h1 className="gradient-text relative mt-4 text-4xl md:text-6xl">{t(locale, 'atelier.title')}</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{t(locale, 'atelier.body')}</p>
        <ul className="mt-8 space-y-3 text-sm text-ink/70">
          <li>· {t(locale, 'atelier.point.measurements')}</li>
          <li>· {t(locale, 'atelier.point.fittings')}</li>
          <li>· {t(locale, 'atelier.closed')}</li>
        </ul>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <div className="aspect-[3/2] overflow-hidden border border-stone bg-mist sm:col-span-2">
            <Photo photo={studioPhotos.room} alt={studioPhotos.room.alt[locale]} sizes="(min-width: 768px) 44vw, 92vw" />
          </div>
          <div className="aspect-[3/2] overflow-hidden border border-stone bg-mist">
            <Photo photo={studioPhotos['room-left']} alt={studioPhotos['room-left'].alt[locale]} sizes="(min-width: 768px) 22vw, 45vw" />
          </div>
          <div className="aspect-[3/2] overflow-hidden border border-stone bg-mist">
            <Photo photo={studioPhotos['room-right']} alt={studioPhotos['room-right'].alt[locale]} sizes="(min-width: 768px) 22vw, 45vw" />
          </div>
        </div>
      </div>
      <div className="card p-6">
        <AppointmentForm
          locale={locale}
          dates={dates}
          availability={availability}
          defaults={{ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' }}
          fabrics={fabrics.map((fabric) => ({ slug: fabric.slug, name: locale === 'ar' ? fabric.name_ar : fabric.name_en }))}
          product={referenced ? { slug: referenced.product.slug, name: pick(referenced.product as unknown as Record<string, unknown>, 'name', locale) } : null}
        />
      </div>
    </div>
  );
}
