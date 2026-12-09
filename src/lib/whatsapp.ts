/**
 * WhatsApp order confirmation through wa.me deep links.
 *
 * There is no WhatsApp API here: the link opens WhatsApp on the customer's or the
 * shop's own phone with the message already written. The number comes from
 * NEXT_PUBLIC_WHATSAPP_NUMBER (digits, with country code) and is never hardcoded.
 */

import { formatMoney } from './money';
import type { Locale, Order } from './types';

/** The shop's WhatsApp number in international digits, or null when it is not configured. */
export function shopWhatsAppNumber(): string | null {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/[^\d]/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** A customer's number as international digits, or null when it cannot be dialled. */
export function toDialableNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 8) return null;
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

/** wa.me link with the text URL-encoded, so Arabic, newlines and currency all survive. */
export function whatsAppHref(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

type Line = { name: string; color: string; size: string; qty: number; totalCents: number };

function money(cents: number, locale: Locale): string {
  return formatMoney(cents, locale);
}

function itemsBlock(lines: Line[], locale: Locale): string {
  return lines
    .map((line) => `• ${line.name} — ${line.size} · ${line.color} ×${line.qty} — ${money(line.totalCents, locale)}`)
    .join('\n');
}

function addressBlock(order: Order): string {
  return [order.line1, order.line2, order.city, order.governorate].filter(Boolean).join('، ');
}

/** The message a customer sends the shop to confirm an order. */
export function customerConfirmationText(order: Order, lines: Line[], locale: Locale): string {
  if (locale === 'ar') {
    return [
      `تأكيد طلب ${order.order_number}`,
      '',
      `الاسم: ${order.name}`,
      'القطع:',
      itemsBlock(lines, locale),
      '',
      `الإجمالي شامل ضريبة القيمة المضافة: ${money(order.total_cents, locale)}`,
      `طريقة الدفع: ${order.payment_method === 'cod' ? 'الدفع عند الاستلام' : 'تحويل بنكي'}`,
      `التوصيل: ${addressBlock(order)}`,
      '',
      'أرجو تأكيد الطلب وموعد التسليم.',
    ].join('\n');
  }
  return [
    `Order confirmation ${order.order_number}`,
    '',
    `Name: ${order.name}`,
    'Items:',
    itemsBlock(lines, locale),
    '',
    `Total including VAT: ${money(order.total_cents, locale)}`,
    `Payment: ${order.payment_method === 'cod' ? 'cash on delivery' : 'bank transfer'}`,
    `Delivery: ${addressBlock(order)}`,
    '',
    'Please confirm the order and the delivery date.',
  ].join('\n');
}

/** The message the shop sends the customer to confirm the same order. */
export function shopConfirmationText(order: Order, lines: Line[], locale: Locale): string {
  if (locale === 'ar') {
    return [
      `مرحبًا ${order.name}،`,
      '',
      `تم تأكيد طلبك ${order.order_number} من VH Uomo.`,
      '',
      itemsBlock(lines, locale),
      '',
      `الإجمالي شامل ضريبة القيمة المضافة: ${money(order.total_cents, locale)}`,
      `التوصيل: ${addressBlock(order)}`,
      '',
      'سنرسل لك رقم الشحنة عند الخروج من الأتيليه. شكرًا لثقتك.',
    ].join('\n');
  }
  return [
    `Hello ${order.name},`,
    '',
    `Your VH Uomo order ${order.order_number} is confirmed.`,
    '',
    itemsBlock(lines, locale),
    '',
    `Total including VAT: ${money(order.total_cents, locale)}`,
    `Delivery: ${addressBlock(order)}`,
    '',
    'We will send the tracking number when it leaves the atelier. Thank you.',
  ].join('\n');
}
