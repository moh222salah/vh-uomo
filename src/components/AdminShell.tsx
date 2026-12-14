'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Item = { href: string; ar: string; en: string; badge?: number };

const GROUPS: { ar: string; en: string; items: Item[] }[] = [
  { ar: 'القيادة', en: 'Overview', items: [{ href: '/admin', ar: 'لوحة القيادة', en: 'Dashboard' }, { href: '/الإدارة', ar: 'التشغيل', en: 'Operations' }] },
  { ar: 'المبيعات', en: 'Sales', items: [{ href: '/admin/orders', ar: 'الطلبات', en: 'Orders' }, { href: '/admin/returns', ar: 'المرتجعات', en: 'Returns' }, { href: '/admin/appointments', ar: 'المواعيد', en: 'Appointments' }] },
  { ar: 'الكتالوج', en: 'Catalog', items: [{ href: '/الإدارة/المنتجات', ar: 'المنتجات', en: 'Products' }, { href: '/الإدارة/الخامات', ar: 'الخامات', en: 'Fabrics' }, { href: '/الإدارة/المخزون', ar: 'المخزون', en: 'Stock' }] },
  { ar: 'النظام', en: 'System', items: [{ href: '/admin/audit', ar: 'سجل العمليات', en: 'Audit log' }, { href: '/admin/password', ar: 'كلمة المرور', en: 'Password' }] },
];

function decode(path: string): string {
  try { return decodeURIComponent(path); } catch { return path; }
}

export default function AdminShell({ locale, name, role, openReturns = 0, children }: { locale: 'ar' | 'en'; name: string; role: string; openReturns?: number; children: React.ReactNode }) {
  const path = decode(usePathname()).replace(/^\/console/, '/الإدارة');
  return (
    <div dir={locale === 'ar' ? 'rtl' : 'ltr'} lang={locale} className="admin-shell">
      <aside className="admin-side">
        <p className="eyebrow">VH Command</p>
        <p className="mt-1 text-sm text-ink/60">{name} · {role}</p>
        <nav aria-label={locale === 'ar' ? 'أقسام الإدارة' : 'Admin sections'}>
          {GROUPS.map((group) => (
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
        </nav>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
