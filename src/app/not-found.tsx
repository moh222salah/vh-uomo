import Link from 'next/link';
import { getLocale, t } from '@/lib/i18n';

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <div className="shell flex min-h-[50vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl">{t(locale, 'notFound.body')}</h1>
      <Link href="/collections" className="btn mt-8">{t(locale, 'notFound.cta')}</Link>
    </div>
  );
}
