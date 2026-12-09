import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/AuthForms';
import { getCurrentUser } from '@/lib/auth';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const locale = await getLocale();
  const user = await getCurrentUser();
  if (user) redirect('/account');

  return (
    <div className="shell max-w-md py-16">
      <h1 className="text-3xl">{t(locale, 'account.login')}</h1>
      <p className="mt-2 text-sm text-ink/60">
        {t(locale, 'account.newClient')} <Link href="/account/register" className="text-brass hover:text-ink">{t(locale, 'account.register')}</Link>
      </p>
      <div className="card mt-8 p-6">
        <LoginForm locale={locale} next={next ?? '/account'} />
      </div>
    </div>
  );
}
