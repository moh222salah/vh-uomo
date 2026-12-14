import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query, queryOne } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { nextStatuses } from '@/lib/orders';
import { changeOrderStatusAction } from '../../actions';
import { Notice, PAYMENT, PageHead, StatusBadge, count, when } from '../../_ui';
import type { Order, OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ACTION_LABEL: Record<string, string> = {
  confirmed: 'تأكيد الطلب',
  cancelled: 'إلغاء الطلب',
  in_atelier: 'تحويل إلى الأتيليه',
  shipped: 'تسجيل الشحن',
  delivered: 'تسجيل التسليم',
};

interface OrderItem {
  id: number;
  name_ar: string;
  name_en: string;
  size: string;
  color_ar: string;
  unit_price_cents: number;
  qty: number;
  line_total_cents: number;
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('orders');
  const { orderNumber } = await params;
  const notices = await searchParams;

  const order = await queryOne<Order>('SELECT * FROM orders WHERE order_number = ?', [orderNumber]);
  if (!order) notFound();

  const items = await query<OrderItem>('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [order.id]);
  const trail = await query<{ created_at: string; actor_email: string; action: string; detail: string | null }>(
    "SELECT created_at, actor_email, action, detail FROM audit_log WHERE entity = 'order' AND entity_id = ? ORDER BY id DESC",
    [orderNumber],
  );

  const allowed = await nextStatuses(order.status);
  const confirmedEvent = [...trail].reverse().find((row) => row.detail?.includes('-> confirmed'));
  const payment = PAYMENT[order.payment_method] ?? { ar: order.payment_method, en: order.payment_method };

  return (
    <div>
      <p className="text-[11px] text-ink/45">
        <Link href="/الإدارة/الطلبات" className="hover:text-brass">
          الطلبات
        </Link>
        <span className="mx-2 text-ink/25">/</span>
        <span dir="ltr">{order.order_number}</span>
      </p>

      <PageHead
        title="الطلب"
        en="Order"
        note={`وصل يوم ${when(order.created_at)} · ${count(items.length)} بند · ${payment.ar}`}
      >
        <span className="font-mono text-sm text-ink/70" dir="ltr">{order.order_number}</span>
        <StatusBadge status={order.status as OrderStatus} />
      </PageHead>

      <Notice saved={notices.saved} error={notices.error} />

      <div className={`mt-5 border px-4 py-3 ${order.status === 'pending' ? 'border-brass/50 bg-brass/5' : 'border-stone'}`}>
        <p className="text-[10px] uppercase tracking-[0.28em] text-brass">حالة التأكيد</p>
        {order.status === 'pending' ? (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            هذا الطلب لم يُؤكَّد بعد: العميل رآه، والميزون لم تتحقق منه. التأكيد يكتب الحالة في قاعدة البيانات ويظهر في صفحة الطلب عند العميل.
          </p>
        ) : confirmedEvent ? (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            تم التأكيد بواسطة <span dir="ltr">{confirmedEvent.actor_email}</span> في {when(confirmedEvent.created_at)}.
          </p>
        ) : (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            الحالة الحالية {order.status}، ولا يوجد أثر تأكيد في سجل التدقيق لهذا الطلب.
          </p>
        )}
      </div>

      {allowed.length > 0 ? (
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            {allowed.map((status) => (
              <form key={status} action={changeOrderStatusAction}>
                <input type="hidden" name="orderNumber" value={order.order_number} />
                <input type="hidden" name="status" value={status} />
                <button type="submit" className={status === 'cancelled' ? 'btn-ghost btn' : 'btn'}>
                  {ACTION_LABEL[status] ?? status}
                </button>
              </form>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-ink/40">
            الإلغاء يعيد كميات هذا الطلب إلى المخزون تلقائيًا. لا حذف للطلبات من هنا.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-[11px] text-ink/45">لا توجد نقلة تالية مسموحة من هذه الحالة.</p>
      )}

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">البنود</h2>
        <ul className="divide-y divide-stone/50">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm">{item.name_ar}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-ink/35" dir="ltr">{item.name_en}</p>
                <p className="mt-1 text-[11px] text-ink/55">
                  {item.size}
                  <span className="mx-1.5 text-ink/25">·</span>
                  {item.color_ar}
                  <span className="mx-1.5 text-ink/25">·</span>
                  ×{count(item.qty)}
                </p>
              </div>
              <span className="shrink-0 text-sm">{formatMoney(item.line_total_cents, 'ar')}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-stone pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-ink/55">المجموع الفرعي</dt><dd>{formatMoney(order.subtotal_cents, 'ar')}</dd></div>
          {order.discount_cents > 0 ? (
            <div className="flex justify-between"><dt className="text-ink/55">خصم العضوية</dt><dd>−{formatMoney(order.discount_cents, 'ar')}</dd></div>
          ) : null}
          <div className="flex justify-between"><dt className="text-ink/55">التوصيل</dt><dd>{formatMoney(order.shipping_cents, 'ar')}</dd></div>
          {order.cod_fee_cents > 0 ? (
            <div className="flex justify-between"><dt className="text-ink/55">رسوم التحصيل</dt><dd>{formatMoney(order.cod_fee_cents, 'ar')}</dd></div>
          ) : null}
          <div className="flex justify-between border-t border-stone pt-2 text-base"><dt>الإجمالي</dt><dd>{formatMoney(order.total_cents, 'ar')}</dd></div>
        </dl>
      </section>

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">العميل</h2>
        <p className="mt-2 text-sm">{order.name}</p>
        <p className="text-[11px] text-ink/55" dir="ltr">{order.phone}</p>
        <p className="text-[11px] text-ink/55" dir="ltr">{order.email}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          {order.line1}
          {order.line2 ? ` · ${order.line2}` : ''}
        </p>
        <p className="text-[11px] text-ink/50">{order.city} · {order.governorate}</p>
        <p className="mt-2 text-[11px] text-ink/50">طريقة الدفع: {payment.ar}</p>
        {order.notes ? (
          <p className="mt-2 border-s border-stone ps-3 text-[11px] leading-relaxed text-ink/60">ملاحظة العميل: {order.notes}</p>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">سجل الحالة</h2>
        <ul className="mt-2 space-y-2 text-[11px]">
          {trail.map((row, index) => (
            <li key={`${row.created_at}-${index}`} className="flex flex-wrap justify-between gap-x-3">
              <span className="text-ink/70" dir="ltr">{row.detail ?? row.action}</span>
              <span className="shrink-0 text-ink/40">{when(row.created_at)}</span>
            </li>
          ))}
          {trail.length === 0 ? <li className="text-ink/50">لا حركة مسجّلة لهذا الطلب.</li> : null}
        </ul>
        <p className="mt-3 text-[10px] leading-relaxed text-ink/35">
          الأسطر الإنجليزية أعلاه مكتوبة بأسماء الحقول في قاعدة البيانات، ولا تُترجم حتى تبقى مطابقة للسجل.
        </p>
      </section>
    </div>
  );
}
