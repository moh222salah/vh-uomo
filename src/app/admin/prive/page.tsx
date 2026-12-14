import { reviewPriveAction } from '@/app/admin/actions';
import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import { getLocale } from '@/lib/i18n';

export default async function PrivePage() {
  await requireCan('customers');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const rows = await query<{ id: number; user_id: number | null; name: string; email: string; phone: string; city: string; note: string | null; status: string; created_at: string }>(
    "SELECT * FROM prive_requests ORDER BY (status = 'pending') DESC, id DESC LIMIT 200");

  return (
    <div>
      <h1 className="text-3xl">VH Privé</h1>
      <p className="mt-2 text-sm text-ink/60">{say('Accepting records the decision and sets the tier of a signed-in client. No e-mail is sent; contact them yourself.', 'القبول يسجل القرار ويحدد مستوى العميل المسجَّل. لا تُرسل رسالة تلقائيًا، تواصل معه بنفسك.')}</p>
      {rows.length === 0 ? <p className="mt-6 text-sm text-ink/60">{say('No requests yet.', 'لا توجد طلبات بعد.')}</p> : (
        <ul className="mt-6 grid gap-3">
          {rows.map((row) => (
            <li key={row.id} className="portal-card">
              <div className="flex flex-wrap justify-between gap-2"><strong className="font-normal">{row.name}</strong><span className="text-xs text-brass">{row.status}</span></div>
              <p className="mt-1 text-sm text-ink/60"><bdi>{row.email}</bdi> · <bdi dir="ltr">{row.phone}</bdi> · {row.city} · {row.created_at.slice(0, 10)}</p>
              {row.note ? <p className="mt-2 text-sm">{row.note}</p> : null}
              {row.status === 'pending' ? (
                <form action={reviewPriveAction} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={row.id} />
                  <select name="tier" defaultValue="silver" className="field w-auto" aria-label={say('Tier', 'المستوى')}>{['silver', 'gold', 'noir'].map((tier) => <option key={tier}>{tier}</option>)}</select>
                  <button name="decision" value="invited" className="btn">{say('Accept', 'قبول')}</button>
                  <button name="decision" value="declined" className="btn btn-ghost">{say('Decline', 'رفض')}</button>
                  {row.user_id ? null : <span className="text-xs text-ink/50">{say('Guest request: set the tier from the client file after they register.', 'طلب زائر: حدد المستوى من ملف العميل بعد تسجيله.')}</span>}
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
