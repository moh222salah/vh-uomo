import { requireCan } from '@/lib/auth';
import { REPORTS, REPORT_PERMISSION, reportCsv, type ReportKind } from '@/lib/reports';
import { audit } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }): Promise<Response> {
  const { kind } = await params;
  if (!(REPORTS as readonly string[]).includes(kind)) return new Response('Not found', { status: 404 });
  const staff = await requireCan(REPORT_PERMISSION[kind as ReportKind]);
  const csv = await reportCsv(kind as ReportKind);
  await audit(staff.email, 'report.export', 'report', kind).catch(() => undefined);
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="vh-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}
