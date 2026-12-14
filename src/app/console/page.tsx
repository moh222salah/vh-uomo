import Link from 'next/link';
import { catalogueStats, lowStock } from '@/lib/catalog';
import { listOrders, ordersSummary } from '@/lib/orders';
import { query, queryOne } from '@/lib/db';
import { requireCan } from '@/lib/auth';
import { permissionsOf } from '@/lib/permissions';
import { formatMoney } from '@/lib/money';
import { AUDIT_LABELS, Kpi, PageHead, StatusBadge, count, when } from './_ui';

export const dynamic = 'force-dynamic';

export default async function ConsoleHome() {
  // Revenue and client names are order data; the layout only proves the visitor is staff.
  const staff = await requireCan('orders');
  const canAudit = permissionsOf(staff).includes('audit');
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
        title="لوحة القيادة"
        en="Dashboard"
        note="كل رقم هنا مقروء من قاعدة بيانات المتجر نفسها التي يراها العميل، وليس من بيانات تجريبية في الواجهة."
      />

      <div className="mt-6 grid gap-px border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="بانتظار التأكيد"
          en="awaiting confirmation"
          value={count(orders.pending)}
          note="طلبات لم يمسّها أحد بعد"
          href="/الإدارة/الطلبات?status=pending"
        />
        <Kpi
          label="مؤكدة أو في الأتيليه"
          en="confirmed or in atelier"
          value={count(orders.confirmed)}
          note={`${count(orders.shipped)} تم شحنها · ${count(orders.delivered)} تم تسليمها`}
          href="/الإدارة/الطلبات?status=confirmed"
        />
        <Kpi
          label="الإيراد المؤكد"
          en="confirmed revenue"
          value={formatMoney(orders.revenueCents, 'ar')}
          note="مجموع الطلبات المؤكدة وما بعدها، بدون الملغاة"
        />
        <Kpi
          label="المخزون"
          en="stock on hand"
          value={`${count(catalogue.units)} وحدة`}
          note={`${count(Number(soldOut?.count ?? 0))} مقاس/لون نافد · ${count(stock.length)} على وشك النفاد`}
          href="/الإدارة/المخزون"
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between border-b border-stone pb-2">
            <h2 className="text-lg">آخر الطلبات</h2>
            <Link href="/الإدارة/الطلبات" className="text-[11px] text-brass hover:text-ink">
              كل الطلبات
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-ink/60">
              لا توجد طلبات في قاعدة البيانات بعد. أول طلب حقيقي من المتجر سيظهر هنا فورًا.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-stone">
              {recent.map((order) => (
                <li key={order.id} className="py-3">
                  <Link href={`/الإدارة/الطلبات/${order.order_number}`} className="flex flex-wrap items-center justify-between gap-2 hover:text-brass">
                    <span className="text-sm" dir="ltr">{order.order_number}</span>
                    <span className="text-xs text-ink/55">{order.name} · {order.governorate}</span>
                    <span className="text-sm">{formatMoney(order.total_cents, 'ar')}</span>
                    <StatusBadge status={order.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {canAudit ? (
        <section>
          <div className="flex items-center justify-between border-b border-stone pb-2">
            <h2 className="text-lg">آخر الحركات</h2>
            <span className="text-[11px] text-ink/40">سجل التدقيق</span>
          </div>
          {auditTail.length === 0 ? (
            <p className="mt-4 text-sm text-ink/60">لا حركة مسجّلة بعد.</p>
          ) : (
            <ul className="mt-2 divide-y divide-stone text-xs">
              {auditTail.map((row, index) => (
                <li key={`${row.created_at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="text-ink/75">
                    {AUDIT_LABELS[row.action] ?? row.action}
                    <span className="mx-1.5 text-ink/30">·</span>
                    <span dir="ltr" className="text-ink/50">{row.entity_id}</span>
                  </span>
                  <span className="text-ink/40">{when(row.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        ) : null}
      </div>

      <section className="mt-12 grid gap-px border border-stone bg-stone md:grid-cols-2">
        <div className="tier-card p-5">
          <p className="eyebrow">ما تفعله هذه اللوحة</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/75">
            <li>تعديل المنتج: الاسم والوصف بالعربية والإنجليزية، السعر، النشر والأرشفة.</li>
            <li>تعديل المخزون لكل مقاس ولون، صفًّا صفًّا، بحفظ واحد.</li>
            <li>تأكيد الطلبات ونقلها بين الحالات المسموحة، مع إرجاع المخزون عند الإلغاء.</li>
            <li>كل تعديل يُكتب في سجل التدقيق باسم المستخدم ووقت القاهرة.</li>
          </ul>
        </div>
        <div className="tier-card p-5">
          <p className="eyebrow">ما لا تفعله</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/60">
            <li>لا تحذف طلبات ولا تعدّل بنود طلب بعد إرساله: الطلب مستند مالي كما وصل.</li>
            <li>لا تعالج مدفوعات ولا استردادًا؛ الدفع عند الاستلام وتحصيل الأتيليه خارج اللوحة.</li>
            <li>لا ترسل رسائل واتساب للعميل؛ التبويب يفتح محادثة فقط.</li>
            <li>لا تحذف المنتجات، ولا تغيّر بنية قاعدة البيانات.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
