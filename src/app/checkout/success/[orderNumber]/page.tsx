import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/orders';
import { canViewOrder } from '@/lib/order-access';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';
import OrderPhoneForm from '@/components/OrderPhoneForm';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import { customerConfirmationText, shopWhatsAppNumber, toDialableNumber, whatsAppHref } from '@/lib/whatsapp';
import Photo from '@/components/Photo';
import { productPhoto } from '@/lib/imagery';

export const metadata: Metadata = { title: 'Order confirmed', robots: { index: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const record = await getOrder(orderNumber);
  if (!record || !(await canViewOrder(orderNumber))) notFound();
  const locale = await getLocale();
  const { order, items } = record;
  const lines = items.map((item) => ({
    name: String(locale === 'ar' ? item.name_ar ?? item.name_en : item.name_en),
    color: String(locale === 'ar' ? item.color_ar ?? item.color_en : item.color_en),
    size: String(item.size),
    qty: Number(item.qty),
    totalCents: Number(item.line_total_cents),
  }));
  const shopNumber = shopWhatsAppNumber();
  const customerNumber = toDialableNumber(order.phone);
  const ar = locale === 'ar';
  const waText = ar
    ? `تأكيد طلب ${order.order_number} — الإجمالي ${formatMoney(order.total_cents, 'ar')}`
    : `Order ${order.order_number} confirmation — total ${formatMoney(order.total_cents, 'en')}`;

  return (
    <>
      <WhatsAppMessage text={waText} />
    <div className="page-hero shell max-w-3xl py-16">
      <div className="hero-aurora" aria-hidden />
      <p className="eyebrow">{t(locale, 'checkout.success.title')}</p>
      <h1 className="gradient-text relative mt-4 text-2xl sm:text-3xl md:text-5xl" dir="ltr">
        <span className="inline-block max-w-full break-all">{order.order_number}</span>
      </h1>
      <p className="mt-3 text-sm text-ink/70">{t(locale, 'checkout.success.body')}</p>

      {shopNumber ? (
        <div className="card mt-6 border-brass/40 bg-brass/5 p-6">
          <p className="eyebrow">{ar ? 'تأكيد الطلب' : 'Confirm the order'}</p>
          <h2 className="mt-2 text-lg">{ar ? 'أكّد طلبك على واتساب' : 'Confirm your order on WhatsApp'}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/70">
            {ar
              ? 'اضغط الزر، ستُفتح واتساب ورسالة جاهزة فيها رقم الطلب والقطع والإجمالي وعنوان التوصيل. أرسلها كما هي.'
              : 'Tap the button: WhatsApp opens with a ready message holding the order number, the items, the total and the delivery address. Send it as it is.'}
          </p>
          {customerNumber ? (
            <a
              href={whatsAppHref(shopNumber, customerConfirmationText(order, lines, locale))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-5 w-full sm:w-auto"
            >
              {ar ? 'أكّد على واتساب' : 'Confirm on WhatsApp'}
            </a>
          ) : (
            <>
              <p className="mt-3 text-sm text-ink/70">
                {ar ? 'نحتاج رقم واتساب لإرسال التأكيد.' : 'We need a WhatsApp number to send the confirmation.'}
              </p>
              <OrderPhoneForm orderNumber={order.order_number} locale={locale} />
            </>
          )}
        </div>
      ) : null}

      <div className="card mt-8 p-6">
        <ul className="divide-y divide-stone">
          {items.map((item) => (
            <li key={String(item.id)} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="flex items-center gap-3">
                <span className="h-12 w-10 shrink-0 overflow-hidden border border-stone bg-mist">
                  <Photo photo={productPhoto(String(item.product_slug))} alt={String(item.name_en)} sizes="40px" />
                </span>
                <span>
                {String(item.name_en)}
                <span className="block text-[11px] text-ink/45">
                  {String(item.color_en)} · {String(item.size)} · ×{String(item.qty)}
                </span>
                </span>
              </span>
              <span>{formatMoney(Number(item.line_total_cents), locale)}</span>
            </li>
          ))}
        </ul>
        <div className="rule my-4" />
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink/60">{t(locale, 'cart.subtotal')}</dt>
            <dd>{formatMoney(order.subtotal_cents, locale)}</dd>
          </div>
          {order.discount_cents > 0 ? (
            <div className="flex justify-between text-brass">
              <dt>{t(locale, 'cart.discount')}</dt>
              <dd>−{formatMoney(order.discount_cents, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-ink/60">{t(locale, 'cart.shipping')}</dt>
            <dd>{order.shipping_cents === 0 ? '—' : formatMoney(order.shipping_cents, locale)}</dd>
          </div>
          {order.cod_fee_cents > 0 ? (
            <div className="flex justify-between">
              <dt className="text-ink/60">{t(locale, 'cart.cod')}</dt>
              <dd>{formatMoney(order.cod_fee_cents, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-base font-medium">
            <dt>{t(locale, 'cart.total')}</dt>
            <dd>{formatMoney(order.total_cents, locale)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[11px] text-ink/50">
          {t(locale, `payment.${order.payment_method}`)} · {order.governorate} · {t(locale, `status.${order.status}`)}
        </p>
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/المجموعات" className="btn btn-ghost">{t(locale, 'home.hero.cta')}</Link>
        <Link href="/حسابي" className="btn">{t(locale, 'account.orders')}</Link>
      </div>
    </div>
    </>
  );
}
