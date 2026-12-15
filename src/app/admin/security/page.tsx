import { requireStaff } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { getLocale } from '@/lib/i18n';
import { otpauthUri } from '@/lib/totp';
import { DisableMfaForm, EnableMfaForm } from '@/components/MfaForms';
import { beginMfaAction, endOtherSessionsAction } from './actions';

export const metadata = { title: 'Security', robots: { index: false, follow: false } };

export default async function SecurityPage() {
  const staff = await requireStaff('/admin/security');
  const locale = await getLocale();
  const ar = locale === 'ar';
  const row = await queryOne<{ totp_secret: string | null; totp_pending: string | null; recovery_codes: string | null }>('SELECT totp_secret, totp_pending, recovery_codes FROM users WHERE id = ?', [staff.id]);
  const on = Boolean(row?.totp_secret);
  const left = row?.recovery_codes ? (JSON.parse(row.recovery_codes) as string[]).length : 0;

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl">{ar ? 'الأمان' : 'Security'}</h1>
      <section className="portal-card mt-6">
        <h2 className="text-lg">{ar ? 'التحقق بخطوتين' : 'Two-step verification'}</h2>
        <p className="mt-2 text-sm text-ink/60">
          {on
            ? (ar ? `مفعّل. رموز الاسترداد المتبقية: ${left}.` : `On. Recovery codes left: ${left}.`)
            : (ar ? 'أضف رمزًا من تطبيق مصادقة (مثل Google Authenticator) عند تسجيل الدخول.' : 'Ask for a code from an authenticator app (such as Google Authenticator) when signing in.')}
        </p>
        {on ? <DisableMfaForm ar={ar} /> : row?.totp_pending ? (
          <div className="mt-4">
            <p className="text-sm">{ar ? 'أضف هذا المفتاح في تطبيق المصادقة (إدخال يدوي)، ثم اكتب الرمز الظاهر:' : 'Add this key in your authenticator app (manual entry), then type the code it shows:'}</p>
            <p dir="ltr" className="portal-card mt-3 break-all font-mono text-sm tracking-widest">{row.totp_pending}</p>
            <p dir="ltr" className="mt-2 break-all text-xs text-ink/50"><a href={otpauthUri(row.totp_pending, staff.email)}>{otpauthUri(row.totp_pending, staff.email)}</a></p>
            <EnableMfaForm ar={ar} />
          </div>
        ) : (
          <form action={beginMfaAction} className="mt-4"><button className="btn">{ar ? 'ابدأ الإعداد' : 'Start setup'}</button></form>
        )}
      </section>
      <section className="portal-card mt-6">
        <h2 className="text-lg">{ar ? 'الجلسات' : 'Sessions'}</h2>
        <p className="mt-2 text-sm text-ink/60">{ar ? 'أنهِ كل الجلسات المفتوحة على أجهزة أخرى وابقَ مسجّلًا هنا.' : 'Sign out every other device and stay signed in here.'}</p>
        <form action={endOtherSessionsAction} className="mt-4"><button className="btn-ghost">{ar ? 'إنهاء الجلسات الأخرى' : 'End other sessions'}</button></form>
      </section>
    </div>
  );
}
