import Link from 'next/link';
import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { getLocale } from '@/lib/i18n';

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireCan('customers');
  const q = ((await searchParams).q ?? '').trim().slice(0, 80);
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const rows = await query<{ id: number; name: string; email: string; phone: string | null; membership_tier: string; orders: number; spend: number }>(
    `SELECT u.id, u.name, u.email, u.phone, u.membership_tier, COUNT(o.id) AS orders,
            COALESCE(SUM(o.total_cents) FILTER (WHERE o.status <> 'cancelled'), 0) AS spend
       FROM users u LEFT JOIN orders o ON o.user_id = u.id
      WHERE u.role = 'customer' AND (u.name ILIKE ? OR u.email ILIKE ? OR COALESCE(u.phone, '') ILIKE ?)
      GROUP BY u.id ORDER BY u.id DESC LIMIT 200`, [like, like, like]);

  return (
    <div>
      <h1 className="text-3xl">{say('Clients', 'العملاء')}</h1>
      <form className="mt-5 flex max-w-xl gap-3">
        <input name="q" defaultValue={q} className="field" placeholder={say('Name, e-mail or phone', 'الاسم أو البريد أو الهاتف')} aria-label={say('Search clients', 'بحث العملاء')} />
        <button className="btn">{say('Search', 'بحث')}</button>
      </form>
      {rows.length === 0 ? <p className="mt-6 text-sm text-ink/60">{say('No matching clients.', 'لا يوجد عملاء مطابقون.')}</p> : (
        <ul className="portal-card portal-feed mt-6">
          {rows.map((row) => (
            <li key={row.id}>
              <Link href={`/admin/customers/${row.id}`} className="hover:text-brass">{row.name}<span className="block text-xs text-ink/50"><bdi>{row.email}</bdi> {row.phone ? <bdi dir="ltr">· {row.phone}</bdi> : null}</span></Link>
              <span className="text-end">{formatMoney(Number(row.spend), locale)}<span className="block text-xs text-ink/50">{row.orders} {say('orders', 'طلب')} · {row.membership_tier}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
