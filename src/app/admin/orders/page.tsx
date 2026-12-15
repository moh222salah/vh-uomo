import Link from 'next/link';
import { requireCan } from '@/lib/auth';
import { adminUpdateOrderStatusAction } from '@/app/actions';
import { listOrdersWithItems, nextStatuses } from '@/lib/orders';
import { shopConfirmationText, shopWhatsAppNumber, toDialableNumber, whatsAppHref } from '@/lib/whatsapp';
import type { OrderStatus } from '@/lib/types';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminOrdersPage() {
  await requireCan('orders');
  const locale = await getLocale();
  const rows = await listOrdersWithItems(200);
  const orders = rows.map((row) => row.order);
  const itemsFor = new Map(rows.map((row) => [row.order.id, row.items]));
  const shopNumber = shopWhatsAppNumber();
  const statusOptions: Record<number, OrderStatus[]> = {};
  for (const order of orders) {
    statusOptions[order.id] = await nextStatuses(order.status);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl">{t(locale, 'admin.orders')}</h1>
        <Link href="/admin/export/orders" className="btn btn-ghost">{t(locale, 'admin.export')}</Link>
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No orders yet.</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone text-left text-[11px] uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">Order</th>
              <th className="py-2">Client</th>
              <th className="py-2">Delivery</th>
              <th className="py-2">Total</th>
              <th className="py-2">Status</th>
              <th className="py-2">Move to</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-stone/60 align-top">
                <td className="py-3">
                  {order.order_number}
                  <span className="block text-[11px] text-ink/45">{order.created_at.slice(0, 16)}</span>
                </td>
                <td className="py-3">
                  {order.name}
                  <span className="block text-[11px] text-ink/45">{order.phone} · {order.email}</span>
                  {shopNumber && toDialableNumber(order.phone) ? (
                    <a
                      href={whatsAppHref(
                        toDialableNumber(order.phone) as string,
                        shopConfirmationText(
                          order,
                          (itemsFor.get(order.id) ?? []).map((item) => ({
                            name: String(item.name_en),
                            color: String(item.color_en),
                            size: String(item.size),
                            qty: Number(item.qty),
                            totalCents: Number(item.line_total_cents),
                          })),
                          'en',
                        ),
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[11px] uppercase tracking-[0.16em] text-brass underline"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                </td>
                <td className="py-3 text-ink/60">
                  {order.governorate}, {order.city}
                  <span className="block text-[11px]">{order.payment_method}</span>
                </td>
                <td className="py-3">{formatMoney(order.total_cents, locale)}</td>
                <td className="py-3 text-brass">{order.status}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-2">
                    {(statusOptions[order.id] ?? []).map((status) => (
                      <form key={status} action={adminUpdateOrderStatusAction}>
                        <input type="hidden" name="orderNumber" value={order.order_number} />
                        <input type="hidden" name="status" value={status} />
                        <button type="submit" className="border border-stone px-2 py-1 text-[10px] uppercase tracking-[0.14em] hover:border-ink">
                          {status}
                        </button>
                      </form>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
