'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Permission } from '@/lib/permissions';
import { setAdminLocaleAction } from '@/app/admin/actions';

type Item = { href: string; ar: string; en: string; badge?: number; need?: Permission };

const GROUPS: { ar: string; en: string; items: Item[] }[] = [
  { ar: 'القيادة', en: 'Overview', items: [{ href: '/admin', ar: 'لوحة القيادة', en: 'Dashboard' }, { need: 'orders', href: '/الإدارة', ar: 'التشغيل', en: 'Operations' }] },
  { ar: 'المبيعات', en: 'Sales', items: [{ need: 'orders', href: '/الإدارة/الطلبات', ar: 'الطلبات', en: 'Orders' }, { need: 'returns', href: '/admin/returns', ar: 'المرتجعات', en: 'Returns' }, { need: 'appointments', href: '/admin/appointments', ar: 'المواعيد', en: 'Appointments' }] },
  { ar: 'العملاء', en: 'Clients', items: [{ need: 'customers', href: '/admin/customers', ar: 'العملاء', en: 'Clients' }, { need: 'customers', href: '/admin/prive', ar: 'عضوية بريفيه', en: 'VH Privé' }] },
  { ar: 'الكتالوج', en: 'Catalog', items: [{ need: 'catalog', href: '/الإدارة/المنتجات', ar: 'المنتجات', en: 'Products' }, { need: 'catalog', href: '/الإدارة/الخامات', ar: 'الخامات', en: 'Fabrics' }, { need: 'catalog', href: '/الإدارة/المخزون', ar: 'المخزون', en: 'Stock' }] },
  { ar: 'الموقع', en: 'Website', items: [{ need: 'content', href: '/admin/content', ar: 'محتوى الموقع', en: 'Site content' }] },
  { ar: 'النظام', en: 'System', items: [{ need: 'team', href: '/admin/team', ar: 'الفريق والصلاحيات', en: 'Team & access' }, { need: 'audit', href: '/admin/audit', ar: 'سجل العمليات', en: 'Audit log' }, { href: '/admin/reports', ar: 'التقارير والتصدير', en: 'Reports & exports' }, { href: '/admin/security', ar: 'الأمان', en: 'Security' }, { href: '/admin/password', ar: 'كلمة المرور', en: 'Password' }] },
];

function decode(path: string): string {
  try { return decodeURIComponent(path); } catch { return path; }
}

export default function AdminShell({ locale, name, role, openReturns = 0, can, children }: { locale: 'ar' | 'en'; name: string; role: string; openReturns?: number; can: Permission[]; children: React.ReactNode }) {
  const path = decode(usePathname()).replace(/^\/console/, '/الإدارة');
  return (
    <div dir={locale === 'ar' ? 'rtl' : 'ltr'} lang={locale} className="admin-shell">
      <aside className="admin-side">
        <p className="eyebrow">VH Command</p>
        <p className="mt-1 text-sm text-ink/60">{name} · {role}</p>
        <form action="/admin/search" role="search" className="mt-4">
          <input name="q" className="field" type="search" minLength={2} placeholder={locale === 'ar' ? 'بحث شامل…' : 'Search everything…'} aria-label={locale === 'ar' ? 'بحث شامل' : 'Search the admin'} />
        </form>
        <nav aria-label={locale === 'ar' ? 'أقسام الإدارة' : 'Admin sections'}>
          {GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => !item.need || can.includes(item.need)) })).filter((group) => group.items.length > 0).map((group) => (
            <div key={group.en} className="admin-group">
              <p className="admin-group-title">{group[locale]}</p>
              {group.items.map((item) => (
                <Link key={item.href} href={item.href} className="admin-link" aria-current={path === item.href ? 'page' : undefined}>
                  <span>{item[locale]}</span>
                  {item.href === '/admin/returns' && openReturns > 0 ? <span className="numeral">{openReturns}</span> : null}
                </Link>
              ))}
            </div>
          ))}
          <Link href="/" className="admin-link">{locale === 'ar' ? 'المتجر' : 'Storefront'}</Link>
          <form action={setAdminLocaleAction}>
            <input type="hidden" name="locale" value={locale === 'ar' ? 'en' : 'ar'} />
            <button type="submit" className="admin-link w-full" aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}>{locale === 'ar' ? 'English' : 'العربية'}</button>
          </form>
        </nav>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
