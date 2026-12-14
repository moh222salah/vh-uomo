import { permissionsOf } from '@/lib/permissions';
import type { Metadata } from 'next';
import AdminShell from '@/components/AdminShell';
import { requireStaff } from '@/lib/auth';
import { openReturnCount } from '@/lib/returns';
import { getLocale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const locale = await getLocale();
  // A count that cannot be read must not take the console down with it.
  const openReturns = await openReturnCount().catch(() => 0);

  return (
    <AdminShell can={permissionsOf(staff)} locale={locale} name={staff.name} role={staff.role} openReturns={openReturns}>
      {children}
    </AdminShell>
  );
}
