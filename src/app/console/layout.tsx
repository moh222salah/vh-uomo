import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'إدارة الميزون · VH Uomo',
  description: 'لوحة إدارة المتجر: الطلبات، المنتجات، الخامات، المخزون.',
  robots: { index: false, follow: false },
};

const NAV = [
  { href: '/الإدارة', ar: 'لوحة القيادة', en: 'Dashboard' },
  { href: '/الإدارة/الطلبات', ar: 'الطلبات', en: 'Orders' },
  { href: '/الإدارة/المنتجات', ar: 'المنتجات', en: 'Products' },
  { href: '/الإدارة/الخامات', ar: 'الخامات', en: 'Fabrics' },
  { href: '/الإدارة/المخزون', ar: 'المخزون', en: 'Stock' },
];

const ROLE: Record<string, string> = { owner: 'المالك', staff: 'فريق الميزون', customer: 'عميل' };

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  // Staff only. A visitor without a staff session is sent to the Arabic sign-in page.
  // The path is percent-encoded because the shared sign-in action puts `next` straight into a
  // Location header, which cannot carry raw Arabic characters.
  const staff = await requireStaff(encodeURI('/الإدارة'));

  return (
    <div dir="rtl" lang="ar" className="shell py-8">
      <header className="border-b border-stone pb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">إدارة الميزون</p>
            <p className="mt-2 text-sm text-ink/70">
              {staff.name}
              <span className="mx-2 text-ink/25">·</span>
              {ROLE[staff.role] ?? staff.role}
              <span className="mx-2 text-ink/25">·</span>
              <span className="text-[11px] text-ink/45" dir="ltr">{staff.email}</span>
            </p>
          </div>
          <Link href="/" className="btn-ghost btn">
            المتجر
          </Link>
        </div>
        <nav className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label="أقسام الإدارة">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="navlink text-sm text-ink/75 hover:text-ink">
              {item.ar}
              <span className="ms-2 text-[9px] uppercase tracking-[0.18em] text-ink/30">{item.en}</span>
            </Link>
          ))}
        </nav>
      </header>
      <div className="pt-7">{children}</div>
    </div>
  );
}
