import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { openReturnCount } from '@/lib/returns';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

const NAV = [
  { href: '/admin', key: 'admin.dashboard' },
  { href: '/admin/products', key: 'admin.products' },
  { href: '/admin/orders', key: 'admin.orders' },
  { href: '/admin/returns', key: 'admin.returns' },
  { href: '/admin/appointments', key: 'admin.appointments' },
  { href: '/admin/audit', key: 'admin.audit' },
  { href: '/admin/password', key: 'admin.password' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const locale = await getLocale();
  // A count that cannot be read must not take the console down with it.
  const openReturns = await openReturnCount().catch(() => 0);

  return (
    <div className="shell py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-4">
        <div>
          <p className="eyebrow">{t(locale, 'admin.title')}</p>
          <p className="mt-1 text-sm text-ink/60">{staff.name} · {staff.role}</p>
        </div>
        <nav className="flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.16em]">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-brass">
              {t(locale, item.key)}
              {item.href === '/admin/returns' && openReturns > 0 ? (
                <span className="numeral ms-1.5 text-brass">{openReturns}</span>
              ) : null}
            </Link>
          ))}
          <Link href="/" className="text-brass hover:text-ink">← Storefront</Link>
        </nav>
      </div>
      <div className="pt-8">{children}</div>
    </div>
  );
}
