import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { RegisterForm } from '@/components/AuthForms';
import { getCurrentUser } from '@/lib/auth';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } };

export default async function RegisterPage() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  if (user) redirect('/account');

  return (
    <div className="shell max-w-md py-16">
      <h1 className="text-3xl">{t(locale, 'account.register')}</h1>
      <p className="mt-2 text-sm text-ink/60">
        <Link href="/account/login" className="text-brass hover:text-ink">{t(locale, 'account.login')}</Link>
      </p>
      <div className="card mt-8 p-6">
        <RegisterForm locale={locale} />
      </div>
    </div>
  );
}
