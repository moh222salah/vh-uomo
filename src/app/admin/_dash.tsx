import type { ReactNode } from 'react';
import type { Locale } from '@/lib/types';
import type { SeriesPoint } from '@/lib/dashboard';

const tag = (locale: Locale) => (locale === 'ar' ? 'ar-EG' : 'en-GB');

export function num(value: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale)).format(value);
}

export function pct(ratio: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale), { style: 'percent', maximumFractionDigits: 0 }).format(ratio);
}

function compact(value: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale), { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function tickLabel(key: string, granularity: 'day' | 'month', locale: Locale): string {
  const date = new Date(`${key}${granularity === 'day' ? '' : '-01'}T12:00:00Z`);
  const options: Intl.DateTimeFormatOptions = granularity === 'day'
    ? { day: 'numeric', month: 'short', timeZone: 'UTC' }
    : { month: 'short', year: '2-digit', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(tag(locale), options).format(date);
}

function niceMax(value: number): number {
  if (value <= 0) return 100;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (value <= step * magnitude) return step * magnitude;
  }
  return 10 * magnitude;
}

/** Change against the previous period of the same length. */
export function Delta({ now, before, locale }: { now: number; before: number | null | undefined; locale: Locale }) {
  if (before === null || before === undefined) return null;
  const title = locale === 'ar' ? 'مقابل الفترة السابقة' : 'vs previous period';
  if (before === 0 && now === 0) return <span className="dash-delta" data-tone="flat" title={title}>—</span>;
  if (before === 0) return <span className="dash-delta" data-tone="up" title={title}>{locale === 'ar' ? 'جديد' : 'New'}</span>;
  const change = (now - before) / before;
  const tone = Math.abs(change) < 0.005 ? 'flat' : change > 0 ? 'up' : 'down';
  const arrow = tone === 'up' ? '▲' : tone === 'down' ? '▼' : '–';
  return <span className="dash-delta" data-tone={tone} title={title}>{arrow} {pct(Math.abs(change), locale)}</span>;
}

export function Sparkline({ values }: { values: number[] }) {
  const W = 120;
  const H = 40;
  const max = Math.max(0, ...values);
  if (values.length < 2 || max === 0) {
    return (
      <svg className="dash-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <line className="dash-spark-flat" x1="0" x2={W} y1={H - 5} y2={H - 5} />
      </svg>
    );
  }
  const step = W / (values.length - 1);
  const points = values.map((value, index) => [index * step, H - 5 - (value / max) * (H - 12)] as const);
  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return (
    <svg className="dash-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="dash-spark-area" d={`${line} L${W} ${H} L0 ${H} Z`} />
      <path className="dash-spark-line" d={line} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Kpi({ label, value, delta, hint, spark }: { label: string; value: string; delta?: ReactNode; hint?: string; spark?: number[] }) {
  return (
    <div className="portal-card dash-kpi" data-spark={spark ? '' : undefined}>
      <span className="eyebrow">{label}</span>
      <strong className="numeral">{value}</strong>
      <div className="dash-kpi-meta">{delta}{hint ? <span className="dash-kpi-hint">{hint}</span> : null}</div>
      {spark ? <Sparkline values={spark} /> : null}
    </div>
  );
}

export function RevenueChart({ points, granularity, locale, money }: { points: SeriesPoint[]; granularity: 'day' | 'month'; locale: Locale; money: (cents: number) => string }) {
  const W = 900;
  const H = 300;
  const L = 52;
  const R = 14;
  const T = 14;
  const B = 30;
  const pw = W - L - R;
  const ph = H - T - B;
  const base = T + ph;
  const count = points.length;
  const peakValue = Math.max(0, ...points.map((point) => point.revenue));
  const top = niceMax(peakValue / 100);
  const maxOrders = Math.max(0, ...points.map((point) => point.orders));
  const slot = pw / Math.max(count, 1);
  const cx = (index: number) => L + slot * index + slot / 2;
  const cy = (egp: number) => T + ph - (egp / top) * ph;
  const coords = points.map((point, index) => [cx(index), cy(point.revenue / 100)] as const);
  const line = coords.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];
  const area = first && last ? `${line} L${last[0].toFixed(1)} ${base} L${first[0].toFixed(1)} ${base} Z` : '';
  const peakIndex = peakValue > 0 ? points.findIndex((point) => point.revenue === peakValue) : -1;
  const barWidth = Math.min(18, Math.max(2, slot * 0.55));
  const every = Math.max(1, Math.ceil(count / 7));
  const ticks = [0, 1, 2, 3].map((index) => (top * index) / 3);

  return (
    <div className="dash-chart" dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={locale === 'ar' ? 'مخطط الإيراد والطلبات' : 'Revenue and orders chart'}>
        <defs>
          <linearGradient id="dash-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--color-brass)', stopOpacity: 0.38 }} />
            <stop offset="100%" style={{ stopColor: 'var(--color-brass)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {ticks.map((value) => (
          <g key={value}>
            <line className="dash-gridline" x1={L} x2={W - R} y1={cy(value)} y2={cy(value)} />
            <text className="dash-axis" x={L - 8} y={cy(value) + 4} textAnchor="end">{compact(value, locale)}</text>
          </g>
        ))}
        {points.map((point, index) => {
          const height = maxOrders > 0 ? (point.orders / maxOrders) * ph * 0.28 : 0;
          return height > 0 ? <rect key={point.key} className="dash-bar-orders" x={cx(index) - barWidth / 2} y={base - height} width={barWidth} height={height} rx="2" /> : null;
        })}
        {area ? <path d={area} style={{ fill: 'url(#dash-fill)' }} /> : null}
        {count > 1 ? <path className="dash-line" d={line} /> : null}
        {peakIndex >= 0 && coords[peakIndex] ? <circle className="dash-peak" cx={coords[peakIndex][0]} cy={coords[peakIndex][1]} r="5" /> : null}
        {points.map((point, index) => (
          <g key={`label-${point.key}`}>
            {index % every === 0 ? <text className="dash-axis" x={cx(index)} y={H - 8} textAnchor="middle">{tickLabel(point.key, granularity, locale)}</text> : null}
            <rect className="dash-hit" x={L + slot * index} y={T} width={slot} height={ph}>
              <title>{`${tickLabel(point.key, granularity, locale)} · ${money(point.revenue)} · ${num(point.orders, locale)} ${locale === 'ar' ? 'طلب' : 'orders'}`}</title>
            </rect>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Donut({ segments, centerValue, centerLabel }: { segments: Array<{ label: string; value: number; color: string }>; centerValue: string; centerLabel: string }) {
  const R = 54;
  const C = 2 * Math.PI * R;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const visible = segments.filter((segment) => segment.value > 0);
  const arcs = visible.map((segment, index) => ({
    ...segment,
    length: (segment.value / total) * C,
    offset: visible.slice(0, index).reduce((sum, previous) => sum + (previous.value / total) * C, 0),
  }));
  return (
    <div className="dash-donut">
      <svg viewBox="0 0 140 140" role="img" aria-label={centerLabel}>
        <circle className="dash-donut-track" cx="70" cy="70" r={R} />
        <g transform="rotate(-90 70 70)">
          {arcs.map((arc) => {
            const dash = Math.max(arc.length - (arcs.length > 1 ? 2 : 0), 0);
            return <circle key={arc.label} className="dash-donut-arc" cx="70" cy="70" r={R} style={{ stroke: arc.color }} strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={-arc.offset} />;
          })}
        </g>
      </svg>
      <div className="dash-donut-center"><strong className="numeral">{centerValue}</strong><span>{centerLabel}</span></div>
    </div>
  );
}

export function Bars({ rows, empty }: { rows: Array<{ key: string; label: string; value: number; display: string; hint?: string }>; empty: string }) {
  if (rows.length === 0) return <p className="dash-note">{empty}</p>;
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="dash-bars">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="dash-row"><span>{row.label}</span><span className="numeral">{row.display}</span></div>
          {row.hint ? <small className="dash-hint">{row.hint}</small> : null}
          <div className="dash-track"><b style={{ width: `${row.value > 0 ? Math.max(3, (row.value / max) * 100) : 0}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Funnel({ steps, locale }: { steps: Array<{ key: string; label: string; value: number }>; locale: Locale }) {
  const base = steps[0]?.value ?? 0;
  return (
    <ol className="dash-funnel">
      {steps.map((step, index) => {
        const ratio = base > 0 ? step.value / base : 0;
        return (
          <li key={step.key}>
            <div className="dash-funnel-wrap">
              <div className="dash-funnel-bar" style={{ width: `${Math.max(ratio * 100, 22)}%`, opacity: 1 - index * 0.16 }}>
                <span>{step.label}</span><strong className="numeral">{num(step.value, locale)}</strong>
              </div>
            </div>
            <small>{base > 0 ? pct(ratio, locale) : '—'}</small>
          </li>
        );
      })}
    </ol>
  );
}

export function StockBar({ parts, locale }: { parts: Array<{ key: string; label: string; value: number; color: string }>; locale: Locale }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <div>
      <div className="dash-stack" role="img" aria-label={parts.map((part) => `${part.label}: ${part.value}`).join(', ')}>
        {parts.filter((part) => part.value > 0).map((part) => <span key={part.key} style={{ width: `${(part.value / Math.max(total, 1)) * 100}%`, background: part.color }} />)}
      </div>
      <ul className="dash-key">
        {parts.map((part) => <li key={part.key}><i style={{ background: part.color }} />{part.label}<b className="numeral">{num(part.value, locale)}</b></li>)}
      </ul>
    </div>
  );
}
