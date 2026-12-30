import { briefLines, readBrief } from '@/lib/fitting-brief';
import type { Metadata } from 'next';
import Link from 'next/link';
import { claimOrderAction, logoutAction, signOutOthersAction, updateProfileAction } from '@/app/actions';
import { PasswordForm } from '@/components/PasswordForm';
import { requireUser } from '@/lib/auth';
import { accountData, otherSessionCount, type Event } from '@/lib/portal';
import { formatMoney } from '@/lib/money';
import { nextTier, tierDiscount } from '@/lib/membership';
import { RETURNS_COPY } from '@/lib/returns-copy';
import { getLocale, t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

export const metadata: Metadata = { title: 'Account', robots: { index: false } };

const TABS = [
  ['overview', 'Overview', 'ملخص الحساب'],
  ['orders', 'Orders', 'طلباتي'],
  ['appointments', 'Appointments', 'مواعيدي'],
  ['returns', 'Returns', 'المرتجعات'],
  ['membership', 'VH Privé', 'عضوية بريفيه'],
  ['activity', 'Activity', 'سجل النشاط'],
  ['security', 'Profile & security', 'بياناتي والأمان'],
] as const;

const WORDS: Record<string, [string, string]> = {
  pending: ['Order placed', 'تم تسجيل الطلب'], confirmed: ['Confirmed', 'تم التأكيد'], in_atelier: ['In the atelier', 'في الأتيليه'],
  shipped: ['Shipped', 'تم الشحن'], delivered: ['Delivered', 'تم التسليم'], cancelled: ['Cancelled', 'ملغي'],
  requested: ['Requested', 'قيد المراجعة'], completed: ['Completed', 'تمت الزيارة'], approved: ['Approved', 'تمت الموافقة'],
  rejected: ['Rejected', 'مرفوض'], collected: ['Collected', 'تم الاستلام'], refunded: ['Refunded', 'تم رد المبلغ'], closed: ['Closed', 'مغلق'],
  invited: ['Invited', 'تمت دعوتك'], declined: ['Not accepted', 'لم يُقبل'],
  fitting: ['Fitting', 'قياس'], consultation: ['Consultation', 'استشارة'],
  order: ['Order', 'طلب'], appointment: ['Appointment', 'موعد'], return_request: ['Return', 'مرتجع'],
  'order.created': ['Order placed', 'تم تسجيل الطلب'], 'order.claimed': ['Added to your account', 'أُضيف إلى حسابك'],
  'appointment.requested': ['Appointment requested', 'طلب موعد'], 'return.requested': ['Return requested', 'طلب إرجاع'],
};
const STEPS = ['pending', 'confirmed', 'in_atelier', 'shipped', 'delivered'] as const;

function helpers(locale: Locale) {
  const ar = locale === 'ar';
  const date = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' });
  return {
    ar,
    say: (en: string, arabic: string) => (ar ? arabic : en),
    word: (key: string) => WORDS[key]?.[ar ? 1 : 0] ?? key,
    when: (iso: string) => date.format(new Date(iso)),
  };
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string; claim?: string; saved?: string }> }) {
  const params = await searchParams;
  const user = await requireUser();
  const locale = await getLocale();
  const { say, word, when, ar } = helpers(locale);
  const tab = TABS.some(([key]) => key === params.tab) ? params.tab! : params.claim ? 'orders' : 'overview';
  const data = await accountData(user.id);
  const open = data.orders.filter((o) => !['delivered', 'cancelled'].includes(o.status));
  const upcoming = data.appointments.filter((a) => ['requested', 'confirmed'].includes(a.status) && new Date(`${a.slot}:00Z`) > new Date());
  const next = nextTier(user.membership_tier);
  const paid = data.orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total_cents, 0);

  const empty = (text: string, href: string, label: string) => (
    <div className="portal-card text-center">
      <p className="text-sm text-ink/60">{text}</p>
      <Link href={href} className="btn btn-ghost mt-4">{label}</Link>
    </div>
  );

  const feed = (events: Event[]) =>
    events.length === 0 ? (
      <p className="text-sm text-ink/60">{say('No activity yet.', 'لا يوجد نشاط بعد.')}</p>
    ) : (
      <ul className="portal-feed">
        {events.map((e, i) => (
          <li key={i}>
            <span>
              {e.to ? `${word(e.entity)} · ${word(e.to)}` : word(e.action)}
              <bdi className="ms-2 text-ink/45">{e.entity === 'appointment' ? '' : e.ref}</bdi>
            </span>
            <time className="text-xs text-ink/45">{when(e.at)}</time>
          </li>
        ))}
      </ul>
    );

  const orderCard = (order: (typeof data.orders)[number], detailed: boolean) => {
    const history = data.events.filter((e) => e.entity === 'order' && e.ref === order.order_number);
    const stamp = (step: string) => (step === 'pending' ? order.created_at : history.find((e) => e.to === step)?.at);
    // "In the atelier" is optional: it is listed only when the order actually went there or is still before shipping.
    const steps = STEPS.filter((step) => step !== 'in_atelier' || stamp(step) || ['pending', 'confirmed'].includes(order.status));
    const reached = steps.indexOf(order.status as (typeof STEPS)[number]);
    return (
      <article key={order.id} className="portal-card">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <Link href={`/الدفع/تم/${order.order_number}`} className="numeral text-lg text-brass" dir="ltr">{order.order_number}</Link>
          <span className="numeral text-lg">{formatMoney(order.total_cents, locale)}</span>
        </div>
        <p className="mt-1 text-xs text-ink/50">{when(order.created_at)}</p>
        {order.status === 'cancelled' ? (
          <p className="mt-4 text-sm text-clay">{word('cancelled')}{stamp('cancelled') ? ` · ${when(stamp('cancelled')!)}` : ''}</p>
        ) : (
          <ol className="track">
            {steps.map((step, index) => (
              <li key={step} data-state={index < reached || order.status === 'delivered' ? 'done' : index === reached ? 'now' : 'next'} aria-current={index === reached ? 'step' : undefined}>
                <span>{word(step)}</span>
                {index <= reached && stamp(step) ? <time>{when(stamp(step)!)}</time> : null}
              </li>
            ))}
          </ol>
        )}
        {detailed ? (
          <ul className="mt-4 divide-y divide-stone border-t border-stone text-sm">
            {data.items.filter((item) => item.order_id === order.id).map((item, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>{ar ? item.name_ar : item.name_en} <span className="text-ink/45">· {ar ? item.color_ar : item.color_en} · {item.size} · ×{item.qty}</span></span>
                <span>{formatMoney(item.line_total_cents, locale)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    );
  };

  return (
    <div className="page-hero shell py-10">
      <div className="hero-aurora" aria-hidden />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{t(locale, 'account.title')}</p>
          <h1 className="gradient-text mt-2 text-4xl md:text-5xl">{user.name}</h1>
          <p className="mt-2 text-sm text-ink/60"><bdi>{user.email}</bdi>{user.phone ? <> · <bdi dir="ltr">{user.phone}</bdi></> : null}</p>
        </div>
        <form action={logoutAction}><button type="submit" className="btn btn-ghost">{t(locale, 'account.logout')}</button></form>
      </div>

      <nav className="portal-tabs" aria-label={say('Account sections', 'أقسام الحساب')}>
        {TABS.map(([key, en, arabic]) => (
          <Link key={key} href={`?tab=${key}`} scroll={false} aria-current={tab === key ? 'page' : undefined}>{say(en, arabic)}</Link>
        ))}
      </nav>

      {tab === 'overview' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [say('Orders in progress', 'طلبات جارية'), String(open.length), 'orders'],
              [say('Upcoming appointments', 'مواعيد قادمة'), String(upcoming.length), 'appointments'],
              [say('Lifetime orders', 'إجمالي الطلبات'), formatMoney(paid, locale), 'orders'],
              [say('Privé tier', 'مستوى العضوية'), user.membership_tier === 'none' ? '—' : user.membership_tier.toUpperCase(), 'membership'],
            ].map(([label, value, to]) => (
              <Link key={label} href={`?tab=${to}`} scroll={false} className="portal-card portal-stat">
                <span className="eyebrow">{label}</span>
                <strong className="numeral">{value}</strong>
              </Link>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section>{data.orders[0] ? orderCard(data.orders[0], false) : empty(t(locale, 'account.noOrders'), '/المجموعات', say('View the collections', 'شاهد المجموعات'))}</section>
            <section className="portal-card"><h2 className="mb-3 text-lg">{say('Latest updates', 'آخر التحديثات')}</h2>{feed(data.events.slice(0, 6))}</section>
          </div>
        </>
      ) : null}

      {tab === 'orders' ? (
        <div className="grid gap-4">
          {data.orders.length === 0 ? empty(t(locale, 'account.noOrders'), '/المجموعات', say('View the collections', 'شاهد المجموعات')) : data.orders.map((o) => orderCard(o, true))}
          <section className="portal-card">
            <h2 className="text-base">{say('Ordered as a guest? Add it to your account', 'طلبت كزائر؟ أضف الطلب لحسابك')}</h2>
            {params.claim ? (
              <p role="status" className={`mt-2 text-sm ${params.claim === 'ok' ? 'text-jade' : 'text-clay'}`}>
                {params.claim === 'ok' ? say('Order added.', 'تمت إضافة الطلب.') : say('The order number and phone do not match.', 'رقم الطلب والهاتف غير متطابقين.')}
              </p>
            ) : null}
            <form action={claimOrderAction} className="mt-3 flex flex-wrap gap-3">
              <input name="orderNumber" required dir="ltr" className="field max-w-60" placeholder="VH-20261214-AB12" aria-label={t(locale, 'account.order')} />
              <input name="phone" required inputMode="tel" dir="ltr" className="field max-w-60" placeholder="01012345678" aria-label={t(locale, 'common.phone')} />
              <button type="submit" className="btn">{say('Add order', 'إضافة')}</button>
            </form>
          </section>
        </div>
      ) : null}

      {tab === 'appointments' ? (
        data.appointments.length === 0 ? empty(t(locale, 'account.noAppointments'), '/الأتيليه', say('Book a fitting', 'احجز قياس')) : (
          <ul className="grid gap-3">
            {data.appointments.map((a) => (
              <li key={a.id} className="portal-card flex flex-wrap justify-between gap-2">
                <span className="numeral" dir="ltr">{a.slot.replace('T', ' · ')}</span>
                <span className="text-ink/60">{word(a.kind)}</span>
                <span className="text-brass">{word(a.status)}</span>
                {briefLines(readBrief(a.brief), locale).map((line) => (
                  <span key={line} className="basis-full text-xs text-ink/50">{line}</span>
                ))}
              </li>
            ))}
          </ul>
        )
      ) : null}

      {tab === 'returns' ? (
        data.returns.length === 0 ? empty(say('No return requests.', 'لا توجد طلبات إرجاع.'), '/الإرجاع', say('Start a return', 'طلب إرجاع')) : (
          <ul className="grid gap-3">
            {data.returns.map((r) => (
              <li key={r.id} className="portal-card">
                <div className="flex flex-wrap justify-between gap-2"><bdi className="numeral text-brass">{r.reference}</bdi><span>{RETURNS_COPY[locale].statuses[r.status].label}</span></div>
                <p className="mt-2 text-sm text-ink/60"><bdi>{r.order_number}</bdi> · {RETURNS_COPY[locale].kinds[r.kind]} · {when(r.created_at)}</p>
                <p className="mt-1 text-xs text-ink/50">{RETURNS_COPY[locale].statuses[r.status].meaning}</p>
              </li>
            ))}
          </ul>
        )
      ) : null}

      {tab === 'membership' ? (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="portal-card portal-stat"><span className="eyebrow">{say('Your tier', 'مستواك')}</span><strong>{user.membership_tier.toUpperCase()}</strong><span className="text-xs text-ink/60">{say(`${Math.round(tierDiscount(user.membership_tier) * 100)}% on ready-to-wear`, `خصم ${Math.round(tierDiscount(user.membership_tier) * 100)}٪ على الجاهز`)}</span></div>
          <div className="portal-card portal-stat"><span className="eyebrow">{t(locale, 'account.member')}</span><strong>{user.membership_since?.slice(0, 10) ?? '—'}</strong></div>
          <div className="portal-card portal-stat"><span className="eyebrow">{t(locale, 'account.nextTier')}</span><strong>{next?.tier.toUpperCase() ?? '—'}</strong>{next ? <span className="text-xs text-ink/60">{say('From', 'من')} {formatMoney(next.remainingCents, locale)}</span> : null}</div>
          {data.prive.map((p) => <p key={p.id} className="portal-card text-sm md:col-span-3">{say('Membership request', 'طلب العضوية')} · {word(p.status === 'pending' ? 'requested' : p.status)} · {when(p.created_at)}</p>)}
          {user.membership_tier === 'none' && data.prive.length === 0 ? <div className="md:col-span-3"><Link href="/بريفيه" className="btn">{say('Request membership', 'اطلب العضوية')}</Link></div> : null}
        </div>
      ) : null}

      {tab === 'activity' ? <section className="portal-card">{feed(data.events)}</section> : null}

      {tab === 'security' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="portal-card">
            <h2 className="text-lg">{say('Profile', 'البيانات الشخصية')}</h2>
            {params.saved ? <p role="status" className={`mt-2 text-sm ${params.saved === '1' ? 'text-jade' : 'text-clay'}`}>{params.saved === '1' ? say('Saved.', 'تم الحفظ.') : say('Check the name and phone number.', 'راجع الاسم ورقم الهاتف.')}</p> : null}
            <form action={updateProfileAction} className="mt-4 space-y-3">
              <label className="label">{t(locale, 'common.name')}<input name="name" className="field mt-1" defaultValue={user.name} required minLength={3} /></label>
              <label className="label">{t(locale, 'common.phone')}<input name="phone" className="field mt-1" dir="ltr" inputMode="tel" defaultValue={user.phone ?? ''} /></label>
              <button type="submit" className="btn">{say('Save', 'حفظ')}</button>
            </form>
            <form action={signOutOthersAction} className="mt-6 border-t border-stone pt-4">
              <p className="mb-3 text-sm text-ink/60">{say('Other signed-in sessions', 'جلسات أخرى مفتوحة')}: {await otherSessionCount(user.id)}</p>
              <button type="submit" className="btn btn-ghost">{say('Sign out other devices', 'تسجيل الخروج من الأجهزة الأخرى')}</button>
            </form>
          </section>
          <section className="portal-card"><h2 className="mb-4 text-lg">{say('Change password', 'تغيير كلمة المرور')}</h2><PasswordForm locale={locale} /></section>
        </div>
      ) : null}
    </div>
  );
}
