import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { permissionsOf, type Permission } from '@/lib/permissions';
import { dashboard } from '@/lib/dashboard';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import { PAYMENT, StatusBadge } from '@/app/console/_ui';
import type { OrderStatus } from '@/lib/types';
import { Bars, Delta, Donut, Funnel, Kpi, RevenueChart, StockBar, num, pct, tickLabel } from './_dash';

export const dynamic = 'force-dynamic';

const RANGES = [[7, '7 days', '٧ أيام'], [30, '30 days', '٣٠ يومًا'], [90, '90 days', '٩٠ يومًا'], [0, 'All time', 'كل الفترة']] as const;

const STATUS_ORDER = ['pending', 'confirmed', 'in_atelier', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR: Record<string, string> = {
  pending: 'var(--color-brass)',
  confirmed: 'var(--color-jade)',
  in_atelier: '#5fa8d3',
  shipped: '#9b8cd6',
  delivered: '#7fc8a9',
  cancelled: 'var(--color-clay)',
};

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ days?: string; denied?: string }> }) {
  const staff = await requireStaff();
  const can = permissionsOf(staff);
  const params = await searchParams;
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const days = RANGES.find(([d]) => String(d) === params.days)?.[0] ?? 30;
  // Sales figures are for roles that work with orders or audit them.
  const sales = can.includes('orders') || can.includes('audit');
  const data = await dashboard(days);
  const { totals, previous } = data;
  const money = (cents: number) => formatMoney(cents, locale);
  const n = (value: number) => num(value, locale);
  const cap = (text: string) => (locale === 'en' ? text.charAt(0).toUpperCase() + text.slice(1) : text);
  const arrow = locale === 'ar' ? '←' : '→';

  const by = (status: string) => data.statuses.find((row) => row.status === status)?.count ?? 0;
  const best = data.series.reduce<(typeof data.series)[number] | null>((top, point) => (point.revenue > (top?.revenue ?? 0) ? point : top), null);
  const confirmRate = totals.orders > 0 ? totals.sold / totals.orders : 0;
  const cancelRate = totals.orders > 0 ? totals.cancelled / totals.orders : 0;
  const noRevenue = totals.revenue === 0;

  const queues = ([
    ['orders', say('Orders to confirm', 'طلبات بانتظار التأكيد'), data.queues.orders, '/الإدارة/الطلبات?status=pending'],
    ['returns', say('Open returns', 'مرتجعات مفتوحة'), data.queues.returns, '/admin/returns'],
    ['appointments', say('Appointments to confirm', 'مواعيد بانتظار التأكيد'), data.queues.appointments, '/admin/appointments'],
    ['customers', say('Privé requests', 'طلبات العضوية'), data.queues.prive, '/admin/prive'],
    ['catalog', say('Sold-out variants', 'مقاسات نافدة'), data.queues.soldout, '/الإدارة/المخزون?low=1'],
  ] as [Permission, string, number, string][]).filter(([perm]) => can.includes(perm));

  const segments = STATUS_ORDER
    .map((status) => ({ label: t(locale, `status.${status}`), value: by(status), color: STATUS_COLOR[status] ?? 'var(--color-stone)' }))
    .filter((segment) => segment.value > 0);

  const funnel = [
    { key: 'received', label: say('Orders received', 'طلبات واردة'), value: totals.orders },
    { key: 'confirmed', label: say('Confirmed', 'مؤكدة'), value: totals.sold },
    { key: 'shipped', label: say('Shipped or delivered', 'شُحنت أو سُلّمت'), value: by('shipped') + by('delivered') },
    { key: 'delivered', label: say('Delivered', 'سُلّمت'), value: by('delivered') },
  ];

  const healthy = Math.max(data.stock.variants - data.stock.soldout - data.stock.low, 0);

  return (
    <div className="dash">
      {params.denied ? <p role="alert" className="mb-4 rounded-xl border border-clay/50 p-3 text-sm text-clay">{say('Your role does not include that section.', 'صلاحيتك لا تشمل هذا القسم.')}</p> : null}

      <header className="dash-head">
        <div>
          <p className="eyebrow">{say('Command centre', 'مركز القيادة')}</p>
          <h1 className="text-3xl">{t(locale, 'admin.dashboard')}</h1>
          {sales ? (
            <p className="dash-sub">
              {days > 0
                ? say(`The last ${days} days, compared with the ${days} days before.`, 'الفترة المختارة مقارنة بالفترة السابقة لها بنفس المدة.')
                : say('Lifetime performance of the store.', 'أداء المتجر منذ البداية.')}
            </p>
          ) : null}
        </div>
        <nav className="flex gap-2" aria-label={say('Period', 'الفترة')}>
          {RANGES.map(([d, en, ar]) => <Link key={d} href={`/admin?days=${d}`} className="admin-chip" aria-current={d === days ? 'page' : undefined}>{say(en, ar)}</Link>)}
        </nav>
      </header>

      {queues.length > 0 ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {queues.map(([, label, value, href]) => (
            <Link key={href} href={href} className="portal-card portal-stat" data-alert={value > 0 || undefined}>
              <span className="text-xs text-ink/60">{label}</span>
              <strong className="numeral">{n(value)}</strong>
              <small className="dash-queue-cta">{value > 0 ? say('Review now', 'راجعها الآن') : say('All clear', 'لا شيء معلّق')} {arrow}</small>
            </Link>
          ))}
        </div>
      ) : null}

      {sales ? (
        <>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi
              label={say('Confirmed revenue', 'الإيراد المؤكد')}
              value={money(totals.revenue)}
              delta={<Delta now={totals.revenue} before={previous?.revenue} locale={locale} />}
              hint={best ? say(`Best day ${tickLabel(best.key, data.granularity, locale)}`, `أفضل يوم ${tickLabel(best.key, data.granularity, locale)}`) : undefined}
              spark={data.series.map((point) => point.revenue)}
            />
            <Kpi
              label={say('Orders', 'الطلبات')}
              value={n(totals.orders)}
              delta={<Delta now={totals.orders} before={previous?.orders} locale={locale} />}
              hint={say(`${n(totals.cancelled)} cancelled`, `${n(totals.cancelled)} ملغاة`)}
              spark={data.series.map((point) => point.orders)}
            />
            <Kpi
              label={say('Average order', 'متوسط الطلب')}
              value={money(totals.average)}
              delta={<Delta now={totals.average} before={previous?.average} locale={locale} />}
              hint={say(`from ${n(totals.sold)} confirmed`, `من ${n(totals.sold)} طلبًا مؤكدًا`)}
            />
            <Kpi
              label={say('New clients', 'عملاء جدد')}
              value={n(totals.clients)}
              delta={<Delta now={totals.clients} before={previous?.clients} locale={locale} />}
              hint={say('registered in period', 'سجّلوا في الفترة')}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="portal-card lg:col-span-2">
              <div className="dash-card-head">
                <div>
                  <h2 className="text-lg">{say('Revenue & orders', 'الإيراد والطلبات')}</h2>
                  <p className="dash-note">{say('Confirmed revenue (line) and order volume (bars), by Cairo time.', 'الإيراد المؤكد (الخط) وعدد الطلبات (الأعمدة) بتوقيت القاهرة.')}</p>
                </div>
                <div className="dash-legend">
                  <span><i data-kind="revenue" />{say('Confirmed revenue', 'الإيراد المؤكد')}</span>
                  <span><i data-kind="orders" />{say('Orders', 'الطلبات')}</span>
                </div>
              </div>
              {data.series.length === 0
                ? <p className="dash-note">{say('No orders in this period.', 'لا توجد طلبات في هذه الفترة.')}</p>
                : <RevenueChart points={data.series} granularity={data.granularity} locale={locale} money={money} />}
              {noRevenue && totals.orders > 0 ? (
                <p className="dash-note">{say('Orders arrived in this period, but none is confirmed yet, so confirmed revenue is zero.', 'وصلت طلبات في هذه الفترة لكن لم يُؤكَّد أي منها بعد، لذلك الإيراد المؤكد صفر.')}</p>
              ) : null}
            </section>

            <section className="portal-card">
              <h2 className="text-lg">{say('Order funnel', 'مسار الطلبات')}</h2>
              <p className="dash-note mb-4">{say('How many orders reach each stage.', 'كم طلبًا يصل إلى كل مرحلة.')}</p>
              <Funnel steps={funnel} locale={locale} />
              <div className="dash-stats">
                <div><strong className="numeral">{totals.orders > 0 ? pct(confirmRate, locale) : '—'}</strong><span>{say('Confirmed', 'نسبة التأكيد')}</span></div>
                <div><strong className="numeral">{totals.orders > 0 ? pct(cancelRate, locale) : '—'}</strong><span>{say('Cancelled', 'نسبة الإلغاء')}</span></div>
                <div><strong className="numeral">{best ? tickLabel(best.key, data.granularity, locale) : '—'}</strong><span>{say('Best day', 'أفضل يوم')}</span></div>
              </div>
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="portal-card">
              <h2 className="mb-4 text-lg">{say('Orders by status', 'الطلبات حسب الحالة')}</h2>
              {segments.length === 0 ? <p className="dash-note">{say('No orders in this period.', 'لا توجد طلبات في هذه الفترة.')}</p> : (
                <>
                  <Donut segments={segments} centerValue={n(totals.orders)} centerLabel={say('orders', 'طلب')} />
                  <ul className="dash-key">
                    {segments.map((segment) => <li key={segment.label}><i style={{ background: segment.color }} />{segment.label}<b className="numeral">{n(segment.value)}</b></li>)}
                  </ul>
                </>
              )}
            </section>

            <section className="portal-card">
              <h2 className="mb-4 text-lg">{say('Best sellers', 'الأكثر مبيعًا')}</h2>
              <Bars
                empty={say('No confirmed sales yet.', 'لا توجد مبيعات مؤكدة بعد.')}
                rows={data.top.map((row) => ({
                  key: row.name_en,
                  label: locale === 'ar' ? row.name_ar : row.name_en,
                  value: row.qty,
                  display: `×${n(row.qty)}`,
                  hint: money(row.revenue),
                }))}
              />
            </section>

            <section className="portal-card">
              <h2 className="mb-4 text-lg">{say('Payment methods', 'طرق الدفع')}</h2>
              <Bars
                empty={say('No orders in this period.', 'لا توجد طلبات في هذه الفترة.')}
                rows={data.payments.map((row) => ({
                  key: row.method,
                  label: cap(PAYMENT[row.method]?.[locale] ?? row.method),
                  value: row.count,
                  display: n(row.count),
                  hint: say(`${money(row.revenue)} confirmed`, `${money(row.revenue)} مؤكد`),
                }))}
              />
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <section className="portal-card">
              <h2 className="mb-4 text-lg">{say('Top governorates', 'أعلى المحافظات')}</h2>
              <Bars
                empty={say('No orders in this period.', 'لا توجد طلبات في هذه الفترة.')}
                rows={data.regions.map((row) => ({
                  key: row.name || 'unknown',
                  label: row.name || say('Unspecified', 'غير محدد'),
                  value: row.count,
                  display: n(row.count),
                  hint: say(`${money(row.revenue)} confirmed`, `${money(row.revenue)} مؤكد`),
                }))}
              />
            </section>

            <section className="portal-card">
              <div className="dash-card-head">
                <h2 className="text-lg">{say('Stock health', 'صحة المخزون')}</h2>
                {can.includes('catalog') ? <Link href="/الإدارة/المخزون" className="text-[11px] text-brass hover:text-ink">{say('Manage stock', 'إدارة المخزون')} {arrow}</Link> : null}
              </div>
              <p className="numeral text-3xl">{n(data.stock.units)}</p>
              <p className="dash-note mb-4">{say(`units across ${n(data.stock.variants)} size/colour variants`, `وحدة عبر ${n(data.stock.variants)} مقاس/لون`)}</p>
              <StockBar
                locale={locale}
                parts={[
                  { key: 'healthy', label: say('Healthy', 'متوفر'), value: healthy, color: 'var(--color-jade)' },
                  { key: 'low', label: say('Low (2 or fewer)', 'ناقص (٢ أو أقل)'), value: data.stock.low, color: 'var(--color-brass)' },
                  { key: 'soldout', label: say('Sold out', 'نافد'), value: data.stock.soldout, color: 'var(--color-clay)' },
                ]}
              />
            </section>

            {can.includes('orders') ? (
              <section className="portal-card">
                <div className="dash-card-head">
                  <h2 className="text-lg">{say('Latest orders', 'آخر الطلبات')}</h2>
                  <Link href="/الإدارة/الطلبات" className="text-[11px] text-brass hover:text-ink">{say('All orders', 'كل الطلبات')} {arrow}</Link>
                </div>
                {data.recent.length === 0 ? <p className="dash-note">{say('No orders yet.', 'لا توجد طلبات بعد.')}</p> : (
                  <ul className="dash-recent">
                    {data.recent.map((row) => (
                      <li key={row.order_number}>
                        <Link href={`/الإدارة/الطلبات/${row.order_number}`}>
                          <span className="min-w-0">
                            <span className="block font-mono text-[12px]" dir="ltr">{row.order_number}</span>
                            <span className="block truncate text-[11px] opacity-55">{row.name} · {row.governorate}</span>
                          </span>
                          <span className="flex shrink-0 flex-col items-end gap-1">
                            <span className="numeral">{money(row.total_cents)}</span>
                            <StatusBadge status={row.status as OrderStatus} locale={locale} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
