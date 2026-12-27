'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import type { Locale } from '@/lib/types';

const SUITS = [
  ['midnight', 'Midnight shawl tuxedo', 'سموكن كحلي بياقة شال', 'evening'],
  ['ivory', 'Ivory dinner jacket', 'جاكيت سهرة عاجي', 'evening'],
  ['velvet', 'Black velvet tuxedo', 'سموكن مخمل أسود', 'evening'],
  ['emerald', 'Emerald three-piece', 'بدلة زمردية ثلاث قطع', 'suit'],
  ['burgundy', 'Burgundy three-piece', 'بدلة نبيتي ثلاث قطع', 'suit'],
  ['plum', 'Plum three-piece', 'بدلة برقوقي ثلاث قطع', 'suit'],
  ['royal', 'Royal blue three-piece', 'بدلة أزرق ملكي ثلاث قطع', 'suit'],
  ['check', 'Charcoal check three-piece', 'بدلة فحمي كاروه ثلاث قطع', 'suit'],
  ['dove', 'Dove grey three-piece', 'بدلة رمادي فاتح ثلاث قطع', 'suit'],
  ['camel', 'Camel three-piece', 'بدلة جملي ثلاث قطع', 'suit'],
  ['rust', 'Rust three-piece', 'بدلة طوبي ثلاث قطع', 'suit'],
  ['olive', 'Olive three-piece', 'بدلة زيتوني ثلاث قطع', 'suit'],
] as const;

const FILTERS = [
  ['all', 'All', 'الكل'],
  ['evening', 'Evening', 'السهرة'],
  ['suit', 'Three-piece', 'ثلاث قطع'],
] as const;

/** The suit rail: garments hang side by side under a brass rod, and the chosen one opens up. */
export default function Studio({ locale }: { locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef(0);
  const intent = useRef<number | undefined>(undefined);
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('all');
  const [active, setActive] = useState<string>(SUITS[0][0]);
  const [viewing, setViewing] = useState(0);
  const ar = locale === 'ar';

  const shown = SUITS.filter((s) => filter === 'all' || s[3] === filter);
  const view = shown[viewing] ?? shown[0]!;
  const name = (s: (typeof SUITS)[number]) => s[ar ? 2 : 1];

  const choose = (next: typeof filter) => {
    setFilter(next);
    setViewing(0);
    setActive(SUITS.find((s) => next === 'all' || s[3] === next)![0]);
  };
  const press = (id: string, i: number) => {
    // On the desktop rail the first tap opens the panel; a tap on the open panel shows it in full.
    if (id !== active && window.matchMedia('(min-width: 1024px)').matches) return setActive(id);
    setActive(id);
    setViewing(i);
    dialog.current?.showModal();
  };
  const turn = (by: number) => setViewing((i) => (i + by + shown.length) % shown.length);

  return (
    <div className="shell">
      <div className="rack keep-dark">
        <div className="rack-filters" role="group" aria-label={ar ? 'تصفية المعروض' : 'Filter the rail'}>
          {FILTERS.map(([key, en, arabic]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => choose(key)}>
              {ar ? arabic : en}
            </button>
          ))}
        </div>
        <div className="rack-rod" aria-hidden />
        <ul className="rack-row">
          {shown.map((s, i) => (
            <li key={s[0]} className="rack-item" data-on={s[0] === active || undefined} style={{ ['--i' as string]: i }}>
              <button
                type="button"
                aria-label={name(s)}
                onClick={() => press(s[0], i)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(s[0])}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  window.clearTimeout(intent.current);
                  intent.current = window.setTimeout(() => setActive(s[0]), 90);
                }}
                onPointerLeave={() => window.clearTimeout(intent.current)}
              >
                <img
                  src={`/studio/${s[0]}-432.webp`}
                  srcSet={`/studio/${s[0]}-432.webp 432w, /studio/${s[0]}.webp 864w`}
                  sizes={s[0] === active ? '(min-width: 1024px) 30rem, 75vw' : '(min-width: 1024px) 14rem, 75vw'}
                  width={864}
                  height={1152}
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
                <span className="rack-spine" aria-hidden>{name(s)}</span>
                <span className="rack-card" aria-hidden>
                  <b>{name(s)}</b>
                  <small>{ar ? 'اضغط للعرض الكامل' : 'Select to view in full'}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className="studio-view"
        aria-label={name(view)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onClose={() => setActive(view[0])}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') turn(ar ? -1 : 1);
          if (e.key === 'ArrowLeft') turn(ar ? 1 : -1);
        }}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = e.clientX - swipe.current;
          if (Math.abs(dx) > 50) turn((dx < 0) !== ar ? 1 : -1);
        }}
      >
        <figure>
          <img src={`/studio/${view[0]}.webp`} width={864} height={1152} alt={name(view)} loading="lazy" decoding="async" draggable={false} />
          <figcaption aria-live="polite">{name(view)} · {viewing + 1}/{shown.length}</figcaption>
        </figure>
        <div className="studio-controls">
          <button type="button" onClick={() => turn(-1)}>{ar ? 'السابق' : 'Previous'}</button>
          <button type="button" autoFocus onClick={() => dialog.current?.close()}>{ar ? 'إغلاق' : 'Close'}</button>
          <button type="button" onClick={() => turn(1)}>{ar ? 'التالي' : 'Next'}</button>
          <Link href="/الأتيليه">{ar ? 'احجز قياسك' : 'Book a fitting'}</Link>
        </div>
      </dialog>
    </div>
  );
}
