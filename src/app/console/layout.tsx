import { permissionsOf } from '@/lib/permissions';
import type { Metadata } from 'next';
import AdminShell from '@/components/AdminShell';
import { requireStaff } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
  const ar = (await getLocale()) === 'ar';
  return {
    title: ar ? 'إدارة الميزون · VH Uomo' : 'Maison console · VH Uomo',
    description: ar ? 'لوحة إدارة المتجر: الطلبات، المنتجات، الخامات، المخزون.' : 'Store console: orders, products, fabrics, stock.',
    robots: { index: false, follow: false },
  };
}

const ROLE: Record<string, { ar: string; en: string }> = {
  owner: { ar: 'المالك', en: 'Owner' },
  staff: { ar: 'فريق الميزون', en: 'Maison team' },
  customer: { ar: 'عميل', en: 'Client' },
};

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  // Staff only. A visitor without a staff session is sent to the Arabic sign-in page.
  // The path is percent-encoded because the shared sign-in action puts `next` straight into a
  // Location header, which cannot carry raw Arabic characters.
  const staff = await requireStaff('/الإدارة');
  const locale = await getLocale();

  return (
    <AdminShell can={permissionsOf(staff)} locale={locale} name={staff.name} role={ROLE[staff.role]?.[locale] ?? staff.role}>
      {children}
    </AdminShell>
  );
}
