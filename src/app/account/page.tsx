import type { Metadata } from 'next';
import Link from 'next/link';
import { claimOrderAction, logoutAction } from '@/app/actions';
import { requireUser } from '@/lib/auth';
import { listAppointmentsForUser } from '@/lib/appointments';
import { listOrdersForUser } from '@/lib/orders';
import { formatMoney } from '@/lib/money';
import { nextTier, tierDiscount } from '@/lib/membership';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Account', robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ claim?: string }> }) {
  const { claim } = await searchParams;
  const user = await requireUser();
  const locale = await getLocale();
  const orders = await listOrdersForUser(user.id);
  const appointments = await listAppointmentsForUser(user.id);
  const upcoming = nextTier(user.membership_tier);

  return (
    <div className="page-hero shell py-14">
      <div className="hero-aurora" aria-hidden />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t(locale, 'account.title')}</p>
          <h1 className="gradient-text relative mt-3 text-4xl md:text-5xl">{user.name}</h1>
          <p className="mt-2 text-sm text-ink/60">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost">{t(locale, 'account.logout')}</button>
        </form>
      </div>

      <div className="mt-8 grid gap-px border border-stone bg-stone md:grid-cols-3">
        <div className="bg-ivory p-5">
          <div className="eyebrow">{t(locale, 'nav.prive')}</div>
          <p className="mt-2 text-xl capitalize">{user.membership_tier}</p>
          <p className="mt-1 text-xs text-ink/60">
            {Math.round(tierDiscount(user.membership_tier) * 100)}% on ready-to-wear
          </p>
        </div>
        <div className="bg-ivory p-5">
          <div className="eyebrow">{t(locale, 'account.member')}</div>
          <p className="mt-2 text-xl">{(user.membership_since ?? '').slice(0, 10) || '—'}</p>
        </div>
        <div className="bg-ivory p-5">
          <div className="eyebrow">{t(locale, 'account.nextTier')}</div>
          <p className="mt-2 text-xl capitalize">{upcoming?.tier ?? '—'}</p>
          {upcoming ? (
            <p className="mt-1 text-xs text-ink/60">From {formatMoney(upcoming.remainingCents, locale)} lifetime</p>
          ) : null}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl">{t(locale, 'account.orders')}</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">{t(locale, 'account.noOrders')}</p>
        ) : (
          <table className="mt-4 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone text-left text-[11px] uppercase tracking-[0.16em] text-ink/50">
                <th className="py-2">{t(locale, 'account.order')}</th>
                <th className="py-2">Date</th>
                <th className="py-2">{t(locale, 'account.status')}</th>
                <th className="py-2 text-right">{t(locale, 'account.total')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-stone/60">
                  <td className="py-3">
                    <Link href={`/الدفع/تم/${order.order_number}`} className="hover:text-brass">
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="py-3 text-ink/60">{order.created_at.slice(0, 10)}</td>
                  <td className="py-3">{order.status}</td>
                  <td className="py-3 text-right">{formatMoney(order.total_cents, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card mt-8 p-5">
        <h2 className="text-base">{locale === 'ar' ? 'طلبت كزائر؟ أضف الطلب لحسابك' : 'Ordered as a guest? Add it to your account'}</h2>
        {claim ? (
          <p role="status" className={`mt-2 text-sm ${claim === 'ok' ? 'text-jade' : 'text-clay'}`}>
            {claim === 'ok'
              ? locale === 'ar' ? 'تمت إضافة الطلب.' : 'Order added.'
              : locale === 'ar' ? 'رقم الطلب والهاتف غير متطابقين.' : 'The order number and phone do not match.'}
          </p>
        ) : null}
        <form action={claimOrderAction} className="mt-3 flex flex-wrap gap-3">
          <input name="orderNumber" required dir="ltr" className="field max-w-60" placeholder="VH-20261214-AB12" aria-label={t(locale, 'account.order')} />
          <input name="phone" required inputMode="tel" dir="ltr" className="field max-w-60" placeholder="01012345678" aria-label={t(locale, 'common.phone')} />
          <button type="submit" className="btn">{locale === 'ar' ? 'إضافة' : 'Add order'}</button>
        </form>
      </section>

      <section className="mt-12">
        <h2 className="text-xl">{t(locale, 'nav.atelier')}</h2>
        {appointments.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">{t(locale, 'account.noAppointments')}</p>
        ) : (
          <ul className="mt-4 divide-y divide-stone border-y border-stone text-sm">
            {appointments.map((appointment) => (
              <li key={appointment.id} className="flex flex-wrap justify-between gap-2 py-3">
                <span>{appointment.slot.replace('T', ' · ')}</span>
                <span className="text-ink/60">{appointment.kind}</span>
                <span className="text-brass">{appointment.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
