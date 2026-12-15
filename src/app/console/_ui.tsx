import Link from 'next/link';
import type { OrderStatus } from '@/lib/types';
import { getLocale } from '@/lib/i18n';

/** Arabic label + English gloss for every order status the store can hold. */
export const STATUS: Record<OrderStatus, { ar: string; en: string; tone: string }> = {
  pending: { ar: 'بانتظار التأكيد', en: 'pending', tone: 'border-brass/50 text-brass' },
  confirmed: { ar: 'مؤكد', en: 'confirmed', tone: 'border-jade/50 text-jade' },
  in_atelier: { ar: 'في الأتيليه', en: 'in atelier', tone: 'border-jade/50 text-jade' },
  shipped: { ar: 'تم الشحن', en: 'shipped', tone: 'border-ink/40 text-ink' },
  delivered: { ar: 'تم التسليم', en: 'delivered', tone: 'border-ink/25 text-ink/80' },
  cancelled: { ar: 'ملغي', en: 'cancelled', tone: 'border-clay/50 text-clay' },
};

export const PAYMENT: Record<string, { ar: string; en: string }> = {
  cod: { ar: 'الدفع عند الاستلام', en: 'cash on delivery' },
  bank_transfer: { ar: 'تحويل بنكي', en: 'bank transfer' },
  atelier: { ar: 'تحصيل في الأتيليه', en: 'paid at the atelier' },
};

export const AUDIT_LABELS: Record<string, string> = {
  'order.created': 'طلب جديد',
  'order.status': 'تغيير حالة طلب',
  'order.phone': 'رقم واتساب أضيف للطلب',
  'stock.updated': 'تعديل مخزون',
  'product.updated': 'تعديل منتج',
  'product.toggle': 'نشر أو أرشفة منتج',
  'user.password': 'تغيير كلمة مرور',
  'user.registered': 'تسجيل حساب',
  'prive.requested': 'طلب عضوية',
  'return.requested': 'طلب إرجاع جديد',
  'return.status': 'تغيير حالة إرجاع',
};

export const AUDIT_LABELS_EN: Record<string, string> = {
  'order.created': 'New order',
  'order.status': 'Order status changed',
  'order.phone': 'WhatsApp number added to order',
  'stock.updated': 'Stock updated',
  'product.updated': 'Product updated',
  'product.toggle': 'Product published or archived',
  'user.password': 'Password changed',
  'user.registered': 'Account registered',
  'prive.requested': 'Membership requested',
  'return.requested': 'New return requested',
  'return.status': 'Return status changed',
};

const NUMBERS = new Intl.NumberFormat('ar-EG');
const NUMBERS_EN = new Intl.NumberFormat('en-US');

/** Arabic-Indic digits everywhere in the console, so counts and money match. */
export function count(value: number, locale: 'ar' | 'en' = 'ar'): string {
  return (locale === 'ar' ? NUMBERS : NUMBERS_EN).format(value);
}

const WHEN = new Intl.DateTimeFormat('ar-EG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
});

/** Cairo time with Arabic month names, e.g. ١٠ ديسمبر ٢٠٢٦، ٥:٢٠ ص */
const WHEN_EN = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
});

export function when(iso: string | null | undefined, locale: 'ar' | 'en' = 'ar'): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return (locale === 'ar' ? WHEN : WHEN_EN).format(date);
}

export function StatusBadge({ status, locale = 'ar' }: { status: OrderStatus; locale?: 'ar' | 'en' }) {
  const meta = STATUS[status] ?? { ar: status, en: status, tone: 'border-stone text-ink/70' };
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] ${meta.tone}`}>
      {locale === 'ar' ? meta.ar : <span className="uppercase tracking-[0.12em]">{meta.en}</span>}
      {locale === 'ar' ? <span className="text-[9px] uppercase tracking-[0.18em] opacity-60">{meta.en}</span> : null}
    </span>
  );
}

export function PageHead({
  title,
  en,
  note,
  children,
}: {
  title: string;
  en: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone pb-4">
      <div>
        <h1 className="text-2xl leading-tight">{title}</h1>
        <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-ink/40">{en}</p>
        {note ? <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ink/60">{note}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}

export async function Notice({ saved, error }: { saved?: string; error?: string }) {
  if (!error && !saved) return null;
  const ar = (await getLocale()) === 'ar';
  if (error) {
    return (
      <p className="mt-4 border border-clay/50 bg-clay/10 px-3 py-2 text-sm text-clay" role="alert">
        {error}
      </p>
    );
  }
  const text =
    saved === '0'
      ? (ar ? 'لم يتغيّر شيء: الأرقام كما هي، ولم يُكتب أي صف.' : 'Nothing changed: the numbers are as they were and no row was written.')
      : saved === '1'
        ? (ar ? 'تم الحفظ. التغيير مسجّل في سجل التدقيق باسمك.' : 'Saved. The change is recorded in the audit log under your name.')
        : saved === 'created'
          ? (ar ? 'تم إنشاء المنتج غير منشور. راجعه ثم انشره.' : 'Product created, unpublished. Review it, then publish.')
          : ar ? `تم الحفظ. عدد الصفوف التي تغيّرت: ${saved}.` : `Saved. Rows changed: ${saved}.`;
  return (
    <p className="mt-4 border border-jade/40 bg-jade/10 px-3 py-2 text-sm text-jade" role="status">
      {text}
    </p>
  );
}

export function Kpi({
  label,
  en,
  value,
  note,
  href,
}: {
  label: string;
  en: string;
  value: string;
  note?: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-[10px] uppercase tracking-[0.28em] text-brass">{label}</p>
      <p className="mt-2 text-2xl leading-none">{value}</p>
      {note ? <p className="mt-2 text-[11px] text-ink/50">{note}</p> : null}
      <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-ink/25">{en}</p>
    </>
  );
  return href ? (
    <Link href={href} className="tier-card block p-4 transition-colors hover:border-brass/60">
      {body}
    </Link>
  ) : (
    <div className="tier-card p-4">{body}</div>
  );
}
