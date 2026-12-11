import Link from 'next/link';
import type { Metadata } from 'next';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'الصفحة غير موجودة · Page not found',
  robots: { index: false, follow: false },
};

/**
 * The house's own 404. A visitor who follows a dead link is still a client, so the
 * page keeps the maison's voice, says plainly that the address does not exist, and
 * offers the three places that do. Both languages are always on the page: a 404 can
 * be reached from a link in either language, and the page must not guess.
 */
export default async function NotFound() {
  const locale = await getLocale();
  return (
    <div className="shell flex min-h-[70vh] flex-col items-start justify-center py-20">
      <div className="flex items-center gap-4">
        <span className="h-px w-12 bg-brass" aria-hidden />
        <p className="eyebrow">VH UOMO</p>
      </div>
      <p
        className="display float-404 mt-6 ps-[3vw] text-[21vw] leading-none text-transparent md:text-[10rem]"
        style={{ WebkitTextStroke: '1px rgba(217,185,122,0.55)' }}
        aria-hidden
      >
        404
      </p>
      <h1 className="mt-2 max-w-xl text-3xl leading-snug">{t(locale, 'notFound.title')}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">{t(locale, 'notFound.body')}</p>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-ink/45">
        <span lang={locale === 'ar' ? 'en' : 'ar'} dir={locale === 'ar' ? 'ltr' : 'rtl'}>
          {t(locale === 'ar' ? 'en' : 'ar', 'notFound.other')}
        </span>
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/المجموعات" className="btn">{t(locale, 'notFound.cta')}</Link>
        <Link href="/" className="btn btn-ghost">{t(locale, 'notFound.home')}</Link>
        <Link href="/الأتيليه" className="btn btn-ghost">{t(locale, 'notFound.atelier')}</Link>
      </div>
    </div>
  );
}
