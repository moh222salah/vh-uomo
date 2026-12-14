import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { listOrders } from '@/lib/orders';
import { query } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { Notice, PageHead, StatusBadge, count, when } from '../_ui';
import type { Order, OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const FILTERS: Array<{ key: string; ar: string }> = [
  { key: '', ar: 'الكل' },
  { key: 'pending', ar: 'بانتظار التأكيد' },
  { key: 'confirmed', ar: 'مؤكد' },
  { key: 'in_atelier', ar: 'في الأتيليه' },
  { key: 'shipped', ar: 'تم الشحن' },
  { key: 'delivered', ar: 'تم التسليم' },
  { key: 'cancelled', ar: 'ملغي' },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; saved?: string; error?: string }>;
}) {
  await requireCan('orders');
  const params = await searchParams;
  const status = FILTERS.some((filter) => filter.key === params.status) ? params.status ?? '' : '';
  const orders = await listOrders(200);
  const shown = status ? orders.filter((order) => order.status === status) : orders;

  // Who confirmed each order and when: read from the audit trail, not inferred from the status.
  const trail = await query<{ entity_id: string; actor_email: string; created_at: string; detail: string | null }>(
    "SELECT entity_id, actor_email, created_at, detail FROM audit_log WHERE action = 'order.status' ORDER BY id DESC LIMIT 500",
  );
  const confirmed = new Map<string, { actor: string; at: string }>();
  for (const row of trail) {
    if (!row.detail?.includes('-> confirmed')) continue;
    if (!confirmed.has(row.entity_id)) confirmed.set(row.entity_id, { actor: row.actor_email, at: row.created_at });
  }

  return (
    <div>
      <PageHead
        title="الطلبات"
        en="Orders"
        note="الطلبات كما وصلت من المتجر. التأكيد يكتب الحالة في قاعدة البيانات ويظهر فورًا في صفحة الطلب عند العميل."
      />
      <Notice saved={params.saved} error={params.error} />

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = filter.key === status;
          const total = filter.key ? orders.filter((order) => order.status === filter.key).length : orders.length;
          return (
            <Link
              key={filter.key || 'all'}
              href={filter.key ? `/الإدارة/الطلبات?status=${filter.key}` : '/الإدارة/الطلبات'}
              className={`border px-3 py-1.5 text-[11px] ${
                active ? 'border-brass text-brass' : 'border-stone text-ink/60 hover:border-ink/40 hover:text-ink'
              }`}
            >
              {filter.ar}
              <span className="ms-2 text-ink/35">{count(total)}</span>
            </Link>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="mt-8 text-sm text-ink/60">لا توجد طلبات في هذه الحالة.</p>
      ) : (
        <ul className="mt-6 divide-y divide-stone border-y border-stone">
          {shown.map((order: Order) => {
            const confirmedBy = confirmed.get(order.order_number);
            return (
              <li key={order.id} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] text-ink/85" dir="ltr">{order.order_number}</p>
                    <p className="mt-1 text-sm">
                      {order.name}
                      <span className="mx-1.5 text-ink/25">·</span>
                      <span className="text-ink/60">{order.governorate}</span>
                    </p>
                    <p className="text-[11px] text-ink/45" dir="ltr">{order.phone}</p>
                  </div>
                  <StatusBadge status={order.status as OrderStatus} />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-ink/55">
                  <span>{when(order.created_at)}</span>
                  <span className="text-sm text-ink/85">{formatMoney(order.total_cents, 'ar')}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone/50 pt-2">
                  <span className="text-[11px]">
                    {confirmedBy ? (
                      <span className="text-jade">
                        أكّده <span dir="ltr">{confirmedBy.actor}</span> · {when(confirmedBy.at)}
                      </span>
                    ) : order.status === 'cancelled' ? (
                      <span className="text-ink/45">أُلغي قبل التأكيد</span>
                    ) : (
                      <span className="text-brass">لم يُؤكَّد</span>
                    )}
                  </span>
                  <Link href={`/الإدارة/الطلبات/${order.order_number}`} className="shrink-0 text-[11px] text-brass hover:text-ink">
                    فتح الطلب
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 text-[11px] leading-relaxed text-ink/40">
        الحالات في المتجر: بانتظار التأكيد ← مؤكد ← في الأتيليه أو تم الشحن ← تم التسليم، وأي طلب قبل التسليم يمكن إلغاؤه.
      </p>
    </div>
  );
}
