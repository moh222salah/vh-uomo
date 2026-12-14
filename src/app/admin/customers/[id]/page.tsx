import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setTierAction } from '@/app/admin/actions';
import { requireCan } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { accountData } from '@/lib/portal';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import type { User } from '@/lib/types';

export default async function CustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireCan('customers');
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const user = await queryOne<User & { created_at: string }>(
    "SELECT id, name, email, phone, membership_tier, membership_since, created_at FROM users WHERE id = ? AND role = 'customer'", [id]);
  if (!user) notFound();
  const data = await accountData(id);
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const none = <p className="mt-2 text-sm text-ink/50">{say('None.', 'لا يوجد.')}</p>;

  return (
    <div>
      <Link href="/admin/customers" className="text-xs text-brass">{say('Clients', 'العملاء')}</Link>
      <h1 className="mt-2 text-3xl">{user.name}</h1>
      <p className="mt-1 text-sm text-ink/60"><bdi>{user.email}</bdi> · <bdi dir="ltr">{user.phone ?? '—'}</bdi> · {say('since', 'منذ')} {user.created_at.slice(0, 10)}</p>

      <form action={setTierAction} className="portal-card mt-5 flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={user.id} />
        <label className="label">{say('Privé tier', 'مستوى العضوية')}
          <select name="tier" defaultValue={user.membership_tier} className="field mt-1">{['none', 'silver', 'gold', 'noir'].map((tier) => <option key={tier}>{tier}</option>)}</select>
        </label>
        <button className="btn">{say('Save', 'حفظ')}</button>
        {(await searchParams).saved ? <span role="status" className="text-sm text-jade">{say('Saved.', 'تم الحفظ.')}</span> : null}
      </form>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="portal-card">
          <h2 className="text-lg">{say('Orders', 'الطلبات')}</h2>
          {data.orders.length === 0 ? none : <ul className="portal-feed">{data.orders.map((o) => <li key={o.id}><Link href={`/الإدارة/الطلبات/${o.order_number}`} className="text-brass" dir="ltr">{o.order_number}</Link><span>{t(locale, `status.${o.status}`)} · {formatMoney(o.total_cents, locale)}</span></li>)}</ul>}
        </section>
        <section className="portal-card">
          <h2 className="text-lg">{say('Appointments', 'المواعيد')}</h2>
          {data.appointments.length === 0 ? none : <ul className="portal-feed">{data.appointments.map((a) => <li key={a.id}><bdi>{a.slot.replace('T', ' · ')}</bdi><span>{a.kind} · {a.status}</span></li>)}</ul>}
        </section>
        <section className="portal-card">
          <h2 className="text-lg">{say('Returns', 'المرتجعات')}</h2>
          {data.returns.length === 0 ? none : <ul className="portal-feed">{data.returns.map((r) => <li key={r.id}><bdi>{r.reference}</bdi><span>{r.kind} · {r.status}</span></li>)}</ul>}
        </section>
        <section className="portal-card">
          <h2 className="text-lg">{say('History', 'السجل')}</h2>
          {data.events.length === 0 ? none : <ul className="portal-feed">{data.events.slice(0, 20).map((e, i) => <li key={i}><bdi>{e.ref} · {e.to || e.action}</bdi><span className="text-xs text-ink/45">{e.at.slice(0, 10)}</span></li>)}</ul>}
        </section>
      </div>
    </div>
  );
}
