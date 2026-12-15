import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query, queryOne } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { nextStatuses } from '@/lib/orders';
import { changeOrderStatusAction } from '../../actions';
import { Notice, PAYMENT, PageHead, StatusBadge, count, when } from '../../_ui';
import type { Order, OrderStatus } from '@/lib/types';
import { getLocale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const ACTION_LABEL: Record<string, { ar: string; en: string }> = {
  confirmed: { ar: 'تأكيد الطلب', en: 'Confirm order' },
  cancelled: { ar: 'إلغاء الطلب', en: 'Cancel order' },
  in_atelier: { ar: 'تحويل إلى الأتيليه', en: 'Move to atelier' },
  shipped: { ar: 'تسجيل الشحن', en: 'Mark as shipped' },
  delivered: { ar: 'تسجيل التسليم', en: 'Mark as delivered' },
};

interface OrderItem {
  id: number;
  name_ar: string;
  name_en: string;
  size: string;
  color_ar: string;
  color_en: string;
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
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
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
          {say('Orders', 'الطلبات')}
        </Link>
        <span className="mx-2 text-ink/25">/</span>
        <span dir="ltr">{order.order_number}</span>
      </p>

      <PageHead
        title={say('Order', 'الطلب')}
        en={say('الطلب', 'Order')}
        note={say(`Received ${when(order.created_at, locale)} · ${count(items.length, locale)} items · ${payment.en}`, `وصل يوم ${when(order.created_at, locale)} · ${count(items.length, locale)} بند · ${payment.ar}`)}
      >
        <span className="font-mono text-sm text-ink/70" dir="ltr">{order.order_number}</span>
        <StatusBadge status={order.status as OrderStatus} locale={locale} />
      </PageHead>

      <Notice saved={notices.saved} error={notices.error} />

      <div className={`mt-5 border px-4 py-3 ${order.status === 'pending' ? 'border-brass/50 bg-brass/5' : 'border-stone'}`}>
        <p className="text-[10px] uppercase tracking-[0.28em] text-brass">{say('Confirmation status', 'حالة التأكيد')}</p>
        {order.status === 'pending' ? (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            {say('This order is not confirmed yet: the client has seen it and the Maison has not verified it. Confirming writes the status to the database and shows on the client order page.', 'هذا الطلب لم يُؤكَّد بعد: العميل رآه، والميزون لم تتحقق منه. التأكيد يكتب الحالة في قاعدة البيانات ويظهر في صفحة الطلب عند العميل.')}
          </p>
        ) : confirmedEvent ? (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            {say('Confirmed by', 'تم التأكيد بواسطة')} <span dir="ltr">{confirmedEvent.actor_email}</span> {say('on', 'في')} {when(confirmedEvent.created_at, locale)}.
          </p>
        ) : (
          <p className="mt-1 text-sm leading-relaxed text-ink/80">
            {say(`Current status ${order.status}; no confirmation trace in the audit log for this order.`, `الحالة الحالية ${order.status}، ولا يوجد أثر تأكيد في سجل التدقيق لهذا الطلب.`)}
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
                  {ACTION_LABEL[status]?.[locale] ?? status}
                </button>
              </form>
            ))}
          </div>
          <p className="text-[11px] leading-relaxed text-ink/40">
            {say('Cancelling returns the quantities of this order to stock automatically. Orders cannot be deleted from here.', 'الإلغاء يعيد كميات هذا الطلب إلى المخزون تلقائيًا. لا حذف للطلبات من هنا.')}
          </p>
        </div>
      ) : (
        <p className="mt-4 text-[11px] text-ink/45">{say('No further transition is allowed from this status.', 'لا توجد نقلة تالية مسموحة من هذه الحالة.')}</p>
      )}

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">{say('Items', 'البنود')}</h2>
        <ul className="divide-y divide-stone/50">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm">{locale === 'ar' ? item.name_ar : item.name_en}</p>
                <p className={`text-[10px] text-ink/35 ${locale === 'ar' ? 'uppercase tracking-[0.14em]' : ''}`} dir={locale === 'ar' ? 'ltr' : 'rtl'}>{locale === 'ar' ? item.name_en : item.name_ar}</p>
                <p className="mt-1 text-[11px] text-ink/55">
                  {item.size}
                  <span className="mx-1.5 text-ink/25">·</span>
                  {locale === 'ar' ? item.color_ar : item.color_en}
                  <span className="mx-1.5 text-ink/25">·</span>
                  ×{count(item.qty, locale)}
                </p>
              </div>
              <span className="shrink-0 text-sm">{formatMoney(item.line_total_cents, locale)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-stone pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-ink/55">{say('Subtotal', 'المجموع الفرعي')}</dt><dd>{formatMoney(order.subtotal_cents, locale)}</dd></div>
          {order.discount_cents > 0 ? (
            <div className="flex justify-between"><dt className="text-ink/55">{say('Membership discount', 'خصم العضوية')}</dt><dd>−{formatMoney(order.discount_cents, locale)}</dd></div>
          ) : null}
          <div className="flex justify-between"><dt className="text-ink/55">{say('Delivery', 'التوصيل')}</dt><dd>{formatMoney(order.shipping_cents, locale)}</dd></div>
          {order.cod_fee_cents > 0 ? (
            <div className="flex justify-between"><dt className="text-ink/55">{say('Collection fee', 'رسوم التحصيل')}</dt><dd>{formatMoney(order.cod_fee_cents, locale)}</dd></div>
          ) : null}
          <div className="flex justify-between border-t border-stone pt-2 text-base"><dt>{say('Total', 'الإجمالي')}</dt><dd>{formatMoney(order.total_cents, locale)}</dd></div>
        </dl>
      </section>

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">{say('Client', 'العميل')}</h2>
        <p className="mt-2 text-sm">{order.name}</p>
        <p className="text-[11px] text-ink/55" dir="ltr">{order.phone}</p>
        <p className="text-[11px] text-ink/55" dir="ltr">{order.email}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          {order.line1}
          {order.line2 ? ` · ${order.line2}` : ''}
        </p>
        <p className="text-[11px] text-ink/50">{order.city} · {order.governorate}</p>
        <p className="mt-2 text-[11px] text-ink/50">{say('Payment method', 'طريقة الدفع')}: {payment[locale]}</p>
        {order.notes ? (
          <p className="mt-2 border-s border-stone ps-3 text-[11px] leading-relaxed text-ink/60">{say('Client note', 'ملاحظة العميل')}: {order.notes}</p>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className="border-b border-stone pb-2 text-lg">{say('Status log', 'سجل الحالة')}</h2>
        <ul className="mt-2 space-y-2 text-[11px]">
          {trail.map((row, index) => (
            <li key={`${row.created_at}-${index}`} className="flex flex-wrap justify-between gap-x-3">
              <span className="text-ink/70" dir="ltr">{row.detail ?? row.action}</span>
              <span className="shrink-0 text-ink/40">{when(row.created_at, locale)}</span>
            </li>
          ))}
          {trail.length === 0 ? <li className="text-ink/50">{say('No activity recorded for this order.', 'لا حركة مسجّلة لهذا الطلب.')}</li> : null}
        </ul>
        <p className="mt-3 text-[10px] leading-relaxed text-ink/35">
          {say('The lines above are written with database field names and are not translated, so they match the log.', 'الأسطر الإنجليزية أعلاه مكتوبة بأسماء الحقول في قاعدة البيانات، ولا تُترجم حتى تبقى مطابقة للسجل.')}
        </p>
      </section>
    </div>
  );
}
