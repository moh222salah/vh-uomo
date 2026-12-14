import type { Metadata } from 'next';
import { adminSetReturnStatusAction } from '@/app/returns/actions';
import { requireCan } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';
import { RETURNS_COPY } from '@/lib/returns-copy';
import { formatStamp, listReturnRequests, nextReturnStatuses, openReturnCount } from '@/lib/returns';
import type { Locale } from '@/lib/types';

export const metadata: Metadata = { title: 'Returns' };

const COPY: Record<Locale, {
  title: string;
  intro: string;
  open: string;
  empty: string;
  labels: { order: string; kind: string; notes: string; status: string; move: string };
  move: string;
  outsideWindow: string;
  inWindow: string;
}> = {
  ar: {
    title: 'طلبات الإرجاع والاستبدال',
    intro:
      'كل بطاقة هنا طلب سجّله عميل. الموقع لا يعتمد طلبًا ولا يرد قيمة ولا يستلم قطعة؛ هذه الصفحة تسجّل ما حدث فعلًا بعد أن يقوم به شخص من الفريق.',
    open: 'طلبات مفتوحة',
    empty: 'لا توجد طلبات إرجاع بعد.',
    labels: { order: 'الطلب', kind: 'النوع', notes: 'القطع والملاحظات', status: 'الحالة', move: 'الخطوة التالية' },
    move: 'حدّث',
    outsideWindow: 'خارج المدة حسب تاريخ الطلب',
    inWindow: 'داخل المدة',
  },
  en: {
    title: 'Return and exchange requests',
    intro:
      'Every card here is a request a client filed. The site does not approve a request, refund anything or collect a piece; this page records what actually happened after a person on the team did it.',
    open: 'Open requests',
    empty: 'No return requests yet.',
    labels: { order: 'Order', kind: 'Type', notes: 'Pieces and notes', status: 'Status', move: 'Next step' },
    move: 'Update',
    outsideWindow: 'Outside the window by order date',
    inWindow: 'Inside the window',
  },
};

export default async function AdminReturnsPage() {
  await requireCan('returns', '/admin/returns');
  const locale = await getLocale();
  const copy = COPY[locale];
  const returnsCopy = RETURNS_COPY[locale];

  const [rows, open] = await Promise.all([listReturnRequests(200), openReturnCount()]);

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl">{copy.title}</h1>
        <p className="text-[11px] uppercase tracking-[0.16em] text-brass">
          {copy.open}: <span className="numeral">{open}</span>
        </p>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/60">{copy.intro}</p>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">{copy.empty}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((row) => {
            const next = nextReturnStatuses(row.status);
            return (
              <li key={row.id} className="border border-stone/70 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] tracking-wide text-brass" dir="ltr">{row.reference}</span>
                  <span className="text-[11px] text-ink/45">{formatStamp(row.created_at, locale)}</span>
                </div>

                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-[12.5px] leading-relaxed">
                  <dt className="text-ink/45">{copy.labels.order}</dt>
                  <dd>
                    <span className="whitespace-nowrap" dir="ltr">{row.order_number}</span>
                    <span className="mt-1 block text-[11px] text-ink/45" dir="ltr">{row.phone}</span>
                  </dd>

                  <dt className="text-ink/45">{copy.labels.kind}</dt>
                  <dd>
                    {returnsCopy.kinds[row.kind]}
                    <span className="ms-2 text-ink/60">{returnsCopy.reasons[row.reason] ?? row.reason}</span>
                  </dd>

                  <dt className="text-ink/45">{copy.labels.notes}</dt>
                  <dd className="text-ink/70">
                    {row.items ?? '—'}
                    {row.note ? <span className="mt-1 block text-[11px] text-ink/45">{row.note}</span> : null}
                  </dd>

                  <dt className="text-ink/45">{copy.labels.status}</dt>
                  <dd>
                    <span className="text-brass">{returnsCopy.statuses[row.status].label}</span>
                    <span className={`ms-2 text-[10px] uppercase tracking-[0.14em] ${row.within_window ? 'text-ink/40' : 'text-clay'}`}>
                      {row.within_window ? copy.inWindow : copy.outsideWindow}
                    </span>
                  </dd>
                </dl>

                {next.length === 0 ? null : (
                  <form action={adminSetReturnStatusAction} className="mt-4 flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <label className="text-[11px] uppercase tracking-[0.16em] text-ink/45" htmlFor={`status-${row.id}`}>
                      {copy.labels.move}
                    </label>
                    <select
                      id={`status-${row.id}`}
                      name="status"
                      className="field max-w-[12rem] py-1.5 text-[12px]"
                      defaultValue={next[0]}
                    >
                      {next.map((status) => (
                        <option key={status} value={status}>
                          {returnsCopy.statuses[status].label}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="btn btn-ghost px-3 py-1.5 text-[11px]">
                      {copy.move}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
