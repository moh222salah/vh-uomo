import Link from 'next/link';
import { catalogueStats, lowStock } from '@/lib/catalog';
import { ordersSummary, listOrders } from '@/lib/orders';
import { listAppointments } from '@/lib/appointments';
import { query, queryOne } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminDashboard() {
  const locale = await getLocale();
  const catalogue = await catalogueStats();
  const orders = await ordersSummary();
  const appointments = await listAppointments(50);
  const pendingAppointments = appointments.filter((item) => item.status === 'requested').length;
  const stock = await lowStock(2);
  const recent = await listOrders(6);
  const priveRequests = await queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM prive_requests WHERE status = 'pending'");
  const auditTail = await query<{ created_at: string; actor_email: string; action: string; entity: string; entity_id: string }>(
    'SELECT created_at, actor_email, action, entity, entity_id FROM audit_log ORDER BY id DESC LIMIT 8',
  );

  const cards = [
    { label: t(locale, 'admin.orders'), value: `${orders.pending} pending`, note: `${orders.confirmed} confirmed · ${orders.shipped} shipped` },
    { label: 'Revenue (confirmed)', value: formatMoney(orders.revenueCents, locale), note: `${orders.delivered} delivered` },
    { label: t(locale, 'admin.appointments'), value: `${pendingAppointments} to confirm`, note: `${appointments.length} total` },
    { label: 'Catalogue', value: `${catalogue.products} products`, note: `${catalogue.variants} variants · ${catalogue.units} units` },
    { label: 'Prive requests', value: `${Number(priveRequests?.count ?? 0)} pending`, note: 'Reviewed by the maison' },
    { label: 'Low stock', value: `${stock.length} variants`, note: 'At or below 2 units' },
  ];

  return (
    <div>
      <div className="grid gap-px border border-stone bg-stone sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="tier-card p-5">
            <div className="eyebrow">{card.label}</div>
            <p className="mt-2 text-xl">{card.value}</p>
            <p className="mt-1 text-xs text-ink/55">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg">{t(locale, 'admin.orders')}</h2>
            <Link href="/admin/orders" className="text-[11px] uppercase tracking-[0.16em] text-brass">All orders →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-ink/60">No orders yet. The first real order will appear here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-stone border-y border-stone text-sm">
              {recent.map((order) => (
                <li key={order.id} className="flex justify-between gap-3 py-3">
                  <span>{order.order_number}<span className="block text-[11px] text-ink/45">{order.name} · {order.governorate}</span></span>
                  <span className="text-end">{formatMoney(order.total_cents, locale)}<span className="block text-[11px] text-brass">{order.status}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-lg">{t(locale, 'admin.audit')}</h2>
          <ul className="mt-3 divide-y divide-stone border-y border-stone text-xs">
            {auditTail.map((row, index) => (
              <li key={`${row.created_at}-${index}`} className="flex justify-between gap-3 py-2">
                <span className="text-ink/70">{row.action} · {row.entity} {row.entity_id}</span>
                <span className="text-ink/40">{row.created_at.slice(5, 16)}</span>
              </li>
            ))}
            {auditTail.length === 0 ? <li className="py-3 text-ink/50">No activity recorded yet.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
