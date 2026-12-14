import { permissionsOf } from '@/lib/permissions';
import type { Metadata } from 'next';
import AdminShell from '@/components/AdminShell';
import { requireStaff } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'إدارة الميزون · VH Uomo',
  description: 'لوحة إدارة المتجر: الطلبات، المنتجات، الخامات، المخزون.',
  robots: { index: false, follow: false },
};

const ROLE: Record<string, string> = { owner: 'المالك', staff: 'فريق الميزون', customer: 'عميل' };

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  // Staff only. A visitor without a staff session is sent to the Arabic sign-in page.
  // The path is percent-encoded because the shared sign-in action puts `next` straight into a
  // Location header, which cannot carry raw Arabic characters.
  const staff = await requireStaff('/الإدارة');

  return (
    <AdminShell can={permissionsOf(staff)} locale="ar" name={staff.name} role={ROLE[staff.role] ?? staff.role}>
      {children}
    </AdminShell>
  );
}
