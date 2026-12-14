import { createStaffAction, updateStaffAction } from '@/app/admin/actions';
import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import { STAFF_ROLES } from '@/lib/permissions';
import { getLocale, t } from '@/lib/i18n';

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireCan('team');
  const notice = await searchParams;
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const rows = await query<{ id: number; name: string; email: string; role: string; staff_role: string | null; disabled_at: string | null }>(
    "SELECT id, name, email, role, staff_role, disabled_at FROM users WHERE role <> 'customer' ORDER BY role, id");
  const options = Object.entries(STAFF_ROLES).map(([key, role]) => <option key={key} value={key}>{role[locale]}</option>);
  const errors: Record<string, string> = {
    fields: say('Check the name, e-mail and role.', 'راجع الاسم والبريد والدور.'),
    password: say('Password: 10+ characters with letters and a number.', 'كلمة المرور: ١٠ أحرف على الأقل وفيها حروف ورقم.'),
    exists: say('That e-mail already has an account.', 'هذا البريد له حساب بالفعل.'),
  };

  return (
    <div>
      <h1 className="text-3xl">{say('Team & access', 'الفريق والصلاحيات')}</h1>
      {notice.error ? <p role="alert" className="mt-3 text-sm text-clay">{errors[notice.error] ?? notice.error}</p> : notice.saved ? <p role="status" className="mt-3 text-sm text-jade">{say('Saved.', 'تم الحفظ.')}</p> : null}

      <ul className="mt-6 grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="portal-card flex flex-wrap items-center justify-between gap-3">
            <span>{row.name}<span className="block text-xs text-ink/50"><bdi>{row.email}</bdi></span></span>
            {row.role === 'owner' ? <span className="text-brass">{say('Owner: full access', 'المالك: كل الصلاحيات')}</span> : (
              <form action={updateStaffAction} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={row.id} />
                <select name="staffRole" defaultValue={row.staff_role ?? 'manager'} className="field w-auto" aria-label={say('Role', 'الدور')}>{options}</select>
                <button name="intent" value={row.disabled_at ? 'disable' : 'save'} className="btn btn-ghost">{say('Save role', 'حفظ الدور')}</button>
                <button name="intent" value={row.disabled_at ? 'enable' : 'disable'} className="btn btn-ghost">{row.disabled_at ? say('Re-enable', 'تفعيل') : say('Disable', 'تعطيل')}</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      <section className="portal-card mt-6">
        <h2 className="text-lg">{say('Add a team member', 'إضافة موظف')}</h2>
        <form action={createStaffAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <input name="name" required minLength={3} className="field" placeholder={t(locale, 'common.name')} aria-label={t(locale, 'common.name')} />
          <input name="email" type="email" required className="field" placeholder={t(locale, 'common.email')} aria-label={t(locale, 'common.email')} />
          <input name="password" type="password" required minLength={10} autoComplete="new-password" className="field" placeholder={say('Temporary password', 'كلمة مرور مؤقتة')} aria-label={say('Temporary password', 'كلمة مرور مؤقتة')} />
          <select name="staffRole" defaultValue="sales" className="field" aria-label={say('Role', 'الدور')}>{options}</select>
          <button className="btn md:col-span-2">{say('Create account', 'إنشاء الحساب')}</button>
        </form>
      </section>
    </div>
  );
}
