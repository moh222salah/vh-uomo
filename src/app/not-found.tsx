import Link from 'next/link';
import { getLocale, t } from '@/lib/i18n';

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <div className="shell flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="display float-404 text-[28vw] leading-none text-transparent md:text-[14rem]" style={{ WebkitTextStroke: '1px rgba(217,185,122,0.55)' }} aria-hidden>404</p>
      <h1 className="mt-3 text-3xl">{t(locale, 'notFound.body')}</h1>
      <Link href="/collections" className="btn mt-8">{t(locale, 'notFound.cta')}</Link>
    </div>
  );
}
