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
  if (user) redirect(user.role === 'owner' || user.role === 'staff' ? '/admin' : '/account');

  return (
    <div className="page-hero shell max-w-md py-16">
      <div className="hero-aurora" aria-hidden />
      <h1 className="gradient-text relative text-4xl">{t(locale, 'account.login')}</h1>
      <p className="mt-2 text-sm text-ink/60">
        {t(locale, 'account.newClient')} <Link href="/حسابي/تسجيل" className="text-brass hover:text-ink">{t(locale, 'account.register')}</Link>
      </p>
      <div className="card mt-8 p-6">
        <LoginForm locale={locale} next={next ?? '/account'} />
      </div>
    </div>
  );
}
