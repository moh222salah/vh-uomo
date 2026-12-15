import Link from 'next/link';
import { catalogueStats, lowStock } from '@/lib/catalog';
import { listOrders, ordersSummary } from '@/lib/orders';
import { query, queryOne } from '@/lib/db';
import { requireCan } from '@/lib/auth';
import { permissionsOf } from '@/lib/permissions';
import { formatMoney } from '@/lib/money';
import { getLocale } from '@/lib/i18n';
import { AUDIT_LABELS, AUDIT_LABELS_EN, Kpi, PageHead, StatusBadge, count, when } from './_ui';

export const dynamic = 'force-dynamic';

export default async function ConsoleHome() {
  // Revenue and client names are order data; the layout only proves the visitor is staff.
  const staff = await requireCan('orders');
  const canAudit = permissionsOf(staff).includes('audit');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const [catalogue, orders, recent, stock, soldOut, auditTail] = await Promise.all([
    catalogueStats(),
    ordersSummary(),
    listOrders(6),
    lowStock(2),
    queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM variants WHERE stock = 0'),
    query<{ created_at: string; actor_email: string; action: string; entity: string; entity_id: string; detail: string | null }>(
      'SELECT created_at, actor_email, action, entity, entity_id, detail FROM audit_log ORDER BY id DESC LIMIT 10',
    ),
  ]);

  return (
    <div>
      <PageHead
        title={say('Dashboard', 'لوحة القيادة')}
        en={say('لوحة القيادة', 'Dashboard')}
        note={say('Every figure here is read from the same store database the client sees, not from demo data in the interface.', 'كل رقم هنا مقروء من قاعدة بيانات المتجر نفسها التي يراها العميل، وليس من بيانات تجريبية في الواجهة.')}
      />

      <div className="mt-6 grid gap-px border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label={say('Awaiting confirmation', 'بانتظار التأكيد')}
          en={say('بانتظار التأكيد', 'awaiting confirmation')}
          value={count(orders.pending, locale)}
          note={say('Orders nobody has touched yet', 'طلبات لم يمسّها أحد بعد')}
          href="/الإدارة/الطلبات?status=pending"
        />
        <Kpi
          label={say('Confirmed or in atelier', 'مؤكدة أو في الأتيليه')}
          en={say('مؤكدة أو في الأتيليه', 'confirmed or in atelier')}
          value={count(orders.confirmed, locale)}
          note={say(`${count(orders.shipped, locale)} shipped · ${count(orders.delivered, locale)} delivered`, `${count(orders.shipped, locale)} تم شحنها · ${count(orders.delivered, locale)} تم تسليمها`)}
          href="/الإدارة/الطلبات?status=confirmed"
        />
        <Kpi
          label={say('Confirmed revenue', 'الإيراد المؤكد')}
          en={say('الإيراد المؤكد', 'confirmed revenue')}
          value={formatMoney(orders.revenueCents, locale)}
          note={say('Confirmed orders and beyond, cancelled excluded', 'مجموع الطلبات المؤكدة وما بعدها، بدون الملغاة')}
        />
        <Kpi
          label={say('Stock', 'المخزون')}
          en={say('المخزون', 'stock on hand')}
          value={say(`${count(catalogue.units, locale)} units`, `${count(catalogue.units, locale)} وحدة`)}
          note={say(`${count(Number(soldOut?.count ?? 0), locale)} sold-out size/colour · ${count(stock.length, locale)} running low`, `${count(Number(soldOut?.count ?? 0), locale)} مقاس/لون نافد · ${count(stock.length, locale)} على وشك النفاد`)}
          href="/الإدارة/المخزون"
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between border-b border-stone pb-2">
            <h2 className="text-lg">{say('Latest orders', 'آخر الطلبات')}</h2>
            <Link href="/الإدارة/الطلبات" className="text-[11px] text-brass hover:text-ink">
              {say('All orders', 'كل الطلبات')}
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-ink/60">
              {say('No orders in the database yet. The first real order from the store will appear here instantly.', 'لا توجد طلبات في قاعدة البيانات بعد. أول طلب حقيقي من المتجر سيظهر هنا فورًا.')}
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-stone">
              {recent.map((order) => (
                <li key={order.id} className="py-3">
                  <Link href={`/الإدارة/الطلبات/${order.order_number}`} className="flex flex-wrap items-center justify-between gap-2 hover:text-brass">
                    <span className="text-sm" dir="ltr">{order.order_number}</span>
                    <span className="text-xs text-ink/55">{order.name} · {order.governorate}</span>
                    <span className="text-sm">{formatMoney(order.total_cents, locale)}</span>
                    <StatusBadge status={order.status} locale={locale} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {canAudit ? (
        <section>
          <div className="flex items-center justify-between border-b border-stone pb-2">
            <h2 className="text-lg">{say('Latest activity', 'آخر الحركات')}</h2>
            <span className="text-[11px] text-ink/40">{say('Audit log', 'سجل التدقيق')}</span>
          </div>
          {auditTail.length === 0 ? (
            <p className="mt-4 text-sm text-ink/60">{say('No activity recorded yet.', 'لا حركة مسجّلة بعد.')}</p>
          ) : (
            <ul className="mt-2 divide-y divide-stone text-xs">
              {auditTail.map((row, index) => (
                <li key={`${row.created_at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="text-ink/75">
                    {(locale === 'ar' ? AUDIT_LABELS : AUDIT_LABELS_EN)[row.action] ?? row.action}
                    <span className="mx-1.5 text-ink/30">·</span>
                    <span dir="ltr" className="text-ink/50">{row.entity_id}</span>
                  </span>
                  <span className="text-ink/40">{when(row.created_at, locale)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        ) : null}
      </div>

      <section className="mt-12 grid gap-px border border-stone bg-stone md:grid-cols-2">
        <div className="tier-card p-5">
          <p className="eyebrow">{say('What this console does', 'ما تفعله هذه اللوحة')}</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/75">
            <li>{say('Edit products: name and description in Arabic and English, price, publish and archive.', 'تعديل المنتج: الاسم والوصف بالعربية والإنجليزية، السعر، النشر والأرشفة.')}</li>
            <li>{say('Edit stock per size and colour, row by row, with one save.', 'تعديل المخزون لكل مقاس ولون، صفًّا صفًّا، بحفظ واحد.')}</li>
            <li>{say('Confirm orders and move them between allowed statuses, restoring stock on cancellation.', 'تأكيد الطلبات ونقلها بين الحالات المسموحة، مع إرجاع المخزون عند الإلغاء.')}</li>
            <li>{say('Every change is written to the audit log with the user name and Cairo time.', 'كل تعديل يُكتب في سجل التدقيق باسم المستخدم ووقت القاهرة.')}</li>
          </ul>
        </div>
        <div className="tier-card p-5">
          <p className="eyebrow">{say('What it does not do', 'ما لا تفعله')}</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/60">
            <li>{say('It does not delete orders or edit order lines after submission: an order is a financial document as received.', 'لا تحذف طلبات ولا تعدّل بنود طلب بعد إرساله: الطلب مستند مالي كما وصل.')}</li>
            <li>{say('It does not process payments or refunds; cash on delivery and atelier collection are outside the console.', 'لا تعالج مدفوعات ولا استردادًا؛ الدفع عند الاستلام وتحصيل الأتيليه خارج اللوحة.')}</li>
            <li>{say('It does not send WhatsApp messages to the client; the tab only opens a chat.', 'لا ترسل رسائل واتساب للعميل؛ التبويب يفتح محادثة فقط.')}</li>
            <li>{say('It does not delete products or change the database structure.', 'لا تحذف المنتجات، ولا تغيّر بنية قاعدة البيانات.')}</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
