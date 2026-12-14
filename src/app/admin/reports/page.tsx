import { requireStaff } from '@/lib/auth';
import { permissionsOf } from '@/lib/permissions';
import { REPORTS, REPORT_PERMISSION, reportCounts } from '@/lib/reports';
import { getLocale } from '@/lib/i18n';

const LABELS = {
  orders: { en: 'Orders', ar: 'الطلبات', note: { en: 'Every order with totals, status and delivery city.', ar: 'كل الطلبات بالإجمالي والحالة ومدينة التوصيل.' } },
  customers: { en: 'Clients', ar: 'العملاء', note: { en: 'Accounts with membership, order count and spend.', ar: 'الحسابات مع العضوية وعدد الطلبات والإنفاق.' } },
  returns: { en: 'Returns & exchanges', ar: 'المرتجعات والاستبدالات', note: { en: 'Requests with reason, status and window check.', ar: 'الطلبات بالسبب والحالة والتحقق من المدة.' } },
  appointments: { en: 'Appointments', ar: 'المواعيد', note: { en: 'Fittings and consultations by slot and status.', ar: 'جلسات القياس والاستشارات حسب الموعد والحالة.' } },
  stock: { en: 'Stock', ar: 'المخزون', note: { en: 'Every size and colour with its current quantity.', ar: 'كل مقاس ولون بكميته الحالية.' } },
} as const;

export default async function ReportsPage() {
  const staff = await requireStaff();
  const can = permissionsOf(staff);
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const counts = await reportCounts();
  const kinds = REPORTS.filter((kind) => can.includes(REPORT_PERMISSION[kind]));
  const num = (n: number) => new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB').format(Number(n));

  return (
    <div>
      <h1 className="text-3xl">{say('Reports & exports', 'التقارير والتصدير')}</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink/60">{say('Figures come straight from the database. Each export is recorded in the audit log.', 'الأرقام من قاعدة البيانات مباشرة، وكل عملية تصدير تُسجَّل في سجل العمليات.')}</p>
      {kinds.length === 0 ? <p className="mt-6 text-sm text-ink/60">{say('Your role has no exportable reports.', 'صلاحيتك لا تتضمن تقارير قابلة للتصدير.')}</p> : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {kinds.map((kind) => (
            <section key={kind} className="portal-card portal-stat">
              <span className="eyebrow">{LABELS[kind][locale]}</span>
              <strong className="numeral">{num(counts[kind])}</strong>
              <p className="text-sm text-ink/60">{LABELS[kind].note[locale]}</p>
              <a href={`/admin/export/${kind}`} className="btn-ghost mt-4 inline-flex" download>{say('Download CSV', 'تنزيل CSV')}</a>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
