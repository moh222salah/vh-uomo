import { requireStaff } from '@/lib/auth';
import { getLocale, t } from '@/lib/i18n';
import { PasswordForm } from '@/components/PasswordForm';

export const metadata = { title: 'Password', robots: { index: false, follow: false } };

export default async function AdminPasswordPage() {
  const staff = await requireStaff('/admin/password');
  const locale = await getLocale();
  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.password')}</h1>
      <p className="mt-2 max-w-xl text-sm text-ink/60">
        Signed in as {staff.email}. Changing the password signs out every other device on this account and keeps you
        signed in here. At least 10 characters, with a letter and a number.
      </p>
      <div className="mt-6">
        <PasswordForm locale={locale} />
      </div>
    </div>
  );
}
