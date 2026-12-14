import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { permissionsOf } from '@/lib/permissions';
import { query } from '@/lib/db';
import { getLocale } from '@/lib/i18n';

type Hit = { href: string; title: string; hint: string };

export default async function AdminSearch({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const staff = await requireStaff();
  const can = permissionsOf(staff);
  const q = ((await searchParams).q ?? '').trim().slice(0, 80);
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const groups: { title: string; hits: Hit[] }[] = [];

  if (q.length >= 2) {
    if (can.includes('orders')) {
      const rows = await query<{ order_number: string; name: string; email: string; status: string }>(
        'SELECT order_number, name, email, status FROM orders WHERE order_number ILIKE ? OR name ILIKE ? OR email ILIKE ? OR phone ILIKE ? ORDER BY id DESC LIMIT 8', [like, like, like, like]);
      groups.push({ title: say('Orders', 'الطلبات'), hits: rows.map((r) => ({ href: `/الإدارة/الطلبات/${r.order_number}`, title: r.order_number, hint: `${r.name} · ${r.status}` })) });
    }
    if (can.includes('customers')) {
      const rows = await query<{ id: number; name: string; email: string }>(
        "SELECT id, name, email FROM users WHERE role = 'customer' AND (name ILIKE ? OR email ILIKE ? OR COALESCE(phone, '') ILIKE ?) ORDER BY id DESC LIMIT 8", [like, like, like]);
      groups.push({ title: say('Clients', 'العملاء'), hits: rows.map((r) => ({ href: `/admin/customers/${r.id}`, title: r.name, hint: r.email })) });
    }
    if (can.includes('catalog')) {
      const rows = await query<{ id: number; name_en: string; name_ar: string; slug: string }>(
        'SELECT id, name_en, name_ar, slug FROM products WHERE name_en ILIKE ? OR name_ar ILIKE ? OR slug ILIKE ? ORDER BY id DESC LIMIT 8', [like, like, like]);
      groups.push({ title: say('Products', 'المنتجات'), hits: rows.map((r) => ({ href: `/الإدارة/المنتجات/${r.id}`, title: locale === 'ar' ? r.name_ar : r.name_en, hint: r.slug })) });
    }
    if (can.includes('returns')) {
      const rows = await query<{ reference: string; order_number: string; status: string }>(
        'SELECT reference, order_number, status FROM return_requests WHERE reference ILIKE ? OR order_number ILIKE ? ORDER BY id DESC LIMIT 8', [like, like]);
      groups.push({ title: say('Returns', 'المرتجعات'), hits: rows.map((r) => ({ href: '/admin/returns', title: r.reference, hint: `${r.order_number} · ${r.status}` })) });
    }
  }
  const found = groups.reduce((sum, g) => sum + g.hits.length, 0);

  return (
    <div>
      <h1 className="text-3xl">{say('Search', 'البحث')}</h1>
      <form className="mt-5 flex max-w-xl gap-3" role="search">
        <input name="q" defaultValue={q} className="field" autoFocus placeholder={say('Order number, client, product…', 'رقم الطلب أو العميل أو المنتج…')} aria-label={say('Search the admin', 'بحث في الإدارة')} />
        <button className="btn">{say('Search', 'بحث')}</button>
      </form>
      {q.length > 0 && q.length < 2 ? <p className="mt-6 text-sm text-ink/60">{say('Type at least two characters.', 'اكتب حرفين على الأقل.')}</p> : null}
      {q.length >= 2 && found === 0 ? <p className="mt-6 text-sm text-ink/60">{say('Nothing matches.', 'لا توجد نتائج مطابقة.')}</p> : null}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {groups.filter((g) => g.hits.length > 0).map((g) => (
          <section key={g.title} className="portal-card">
            <h2 className="text-lg">{g.title}</h2>
            <ul className="portal-feed mt-2">
              {g.hits.map((h) => <li key={h.href + h.title}><Link href={h.href} className="hover:text-brass"><bdi>{h.title}</bdi><span className="block text-xs text-ink/50"><bdi>{h.hint}</bdi></span></Link></li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
