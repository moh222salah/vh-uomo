import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { permissionsOf, type Permission } from '@/lib/permissions';
import { insights } from '@/lib/insights';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';

const RANGES = [[7, '7 days', '٧ أيام'], [30, '30 days', '٣٠ يومًا'], [90, '90 days', '٩٠ يومًا'], [0, 'All time', 'كل الفترة']] as const;

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ days?: string; denied?: string }> }) {
  const staff = await requireStaff();
  const can = permissionsOf(staff);
  const params = await searchParams;
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const days = RANGES.find(([d]) => String(d) === params.days)?.[0] ?? 30;
  // Sales figures are for roles that work with orders or audit them.
  const sales = can.includes('orders') || can.includes('audit');
  const data = await insights(days);
  const num = (n: number) => new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB').format(n);
  const peak = Math.max(1, ...data.series.map((row) => Number(row.value)));
  const busiest = Math.max(1, ...data.statuses.map((row) => row.count));
  const queues = ([
    ['orders', say('Orders to confirm', 'طلبات بانتظار التأكيد'), data.queues.orders, '/الإدارة/الطلبات?status=pending'],
    ['returns', say('Open returns', 'مرتجعات مفتوحة'), data.queues.returns, '/admin/returns'],
    ['appointments', say('Appointments to confirm', 'مواعيد بانتظار التأكيد'), data.queues.appointments, '/admin/appointments'],
    ['customers', say('Privé requests', 'طلبات العضوية'), data.queues.prive, '/admin/prive'],
    ['catalog', say('Sold-out variants', 'مقاسات نافدة'), data.queues.soldout, '/الإدارة/المخزون?low=1'],
  ] as [Permission, string, number, string][]).filter(([perm]) => can.includes(perm));

  return (
    <div>
      {params.denied ? <p role="alert" className="mb-4 rounded-xl border border-clay/50 p-3 text-sm text-clay">{say('Your role does not include that section.', 'صلاحيتك لا تشمل هذا القسم.')}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{t(locale, 'admin.dashboard')}</h1>
        <nav className="flex gap-2" aria-label={say('Period', 'الفترة')}>
          {RANGES.map(([d, en, ar]) => <Link key={d} href={`/admin?days=${d}`} className="admin-chip" aria-current={d === days ? 'page' : undefined}>{say(en, ar)}</Link>)}
        </nav>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {queues.map(([, label, value, href]) => (
          <Link key={href} href={href} className="portal-card portal-stat" data-alert={value > 0 || undefined}>
            <span className="text-xs text-ink/60">{label}</span><strong className="numeral">{num(value)}</strong>
          </Link>
        ))}
      </div>

      {sales ? (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              [say('Confirmed revenue', 'الإيراد المؤكد'), formatMoney(Number(data.totals.revenue), locale)],
              [say('Orders', 'الطلبات'), num(data.totals.orders)],
              [say('Average order', 'متوسط الطلب'), formatMoney(data.totals.sold ? Number(data.totals.revenue) / data.totals.sold : 0, locale)],
              [say('New clients', 'عملاء جدد'), num(data.totals.clients)],
            ].map(([label, value]) => <div key={label} className="portal-card portal-stat"><span className="eyebrow">{label}</span><strong className="numeral">{value}</strong></div>)}
          </div>

          <section className="portal-card mt-6">
            <h2 className="text-lg">{say('Confirmed revenue over time', 'الإيراد المؤكد عبر الفترة')}</h2>
            {data.series.length === 0 ? <p className="mt-4 text-sm text-ink/60">{say('No orders in this period.', 'لا توجد طلبات في هذه الفترة.')}</p> : (
              <>
                <p className="mt-1 text-xs text-ink/50">{say('Peak', 'الأعلى')}: {formatMoney(peak, locale)}</p>
                <div className="chart-bars" dir="ltr">
                  {data.series.map((row) => (
                    <div key={row.label} tabIndex={0} aria-label={`${row.label}: ${formatMoney(Number(row.value), locale)}`}>
                      <span className="chart-tip">{row.label} · {formatMoney(Number(row.value), locale)} · {num(row.orders)} {say('orders', 'طلب')}</span>
                      <i style={{ height: `${(Number(row.value) / peak) * 100}%` }} />
                      <small>{row.label}</small>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="portal-card">
              <h2 className="text-lg">{say('Orders by status', 'الطلبات حسب الحالة')}</h2>
              <ul className="mt-4 space-y-3">
                {data.statuses.map((row) => (
                  <li key={row.status} className="chart-row"><span>{t(locale, `status.${row.status}`)}</span><i><b style={{ width: `${(row.count / busiest) * 100}%` }} /></i><span className="numeral">{num(row.count)}</span></li>
                ))}
              </ul>
            </section>
            <section className="portal-card">
              <h2 className="text-lg">{say('Best sellers', 'الأكثر مبيعًا')}</h2>
              {data.top.length === 0 ? <p className="mt-4 text-sm text-ink/60">{say('No confirmed sales yet.', 'لا توجد مبيعات مؤكدة بعد.')}</p> : (
                <ol className="portal-feed mt-2">{data.top.map((row) => <li key={row.name_en}><span>{locale === 'ar' ? row.name_ar : row.name_en}</span><span className="numeral text-brass">×{num(Number(row.qty))}</span></li>)}</ol>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
