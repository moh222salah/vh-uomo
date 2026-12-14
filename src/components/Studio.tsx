'use client';

import { useRef, useState } from 'react';
import type { Locale } from '@/lib/types';

const SUITS = [
  ['midnight', 'Midnight shawl tuxedo', 'سموكن كحلي بياقة شال'],
  ['ivory', 'Ivory dinner jacket', 'جاكيت سهرة عاجي'],
  ['velvet', 'Black velvet tuxedo', 'سموكن مخمل أسود'],
  ['emerald', 'Emerald three-piece', 'بدلة زمردية ثلاث قطع'],
  ['burgundy', 'Burgundy three-piece', 'بدلة نبيتي ثلاث قطع'],
  ['plum', 'Plum three-piece', 'بدلة برقوقي ثلاث قطع'],
  ['royal', 'Royal blue three-piece', 'بدلة أزرق ملكي ثلاث قطع'],
  ['check', 'Charcoal check three-piece', 'بدلة فحمي كاروه ثلاث قطع'],
  ['dove', 'Dove grey three-piece', 'بدلة رمادي فاتح ثلاث قطع'],
  ['camel', 'Camel three-piece', 'بدلة جملي ثلاث قطع'],
  ['rust', 'Rust three-piece', 'بدلة طوبي ثلاث قطع'],
  ['olive', 'Olive three-piece', 'بدلة زيتوني ثلاث قطع'],
] as const;

/** Points on the room render (percent of width and height) and the suit each one opens. */
const SPOTS: [string, number, number][] = [
  ['velvet', 3, 41], ['burgundy', 8.5, 43], ['royal', 6, 80], ['ivory', 24.5, 52], ['midnight', 50, 50],
  ['camel', 75.5, 52], ['plum', 90.5, 43], ['check', 96, 42], ['dove', 90, 80],
];

export default function Studio({ locale }: { locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef(0);
  const [index, setIndex] = useState(0);
  const ar = locale === 'ar';
  const label = (i: number) => SUITS[i]![ar ? 2 : 1];
  const suit = SUITS[index]!;

  const open = (id: string) => {
    setIndex(SUITS.findIndex((s) => s[0] === id));
    dialog.current?.showModal();
  };
  const turn = (by: number) => setIndex((i) => (i + by + SUITS.length) % SUITS.length);

  return (
    <>
      <div className="studio-pan" dir="ltr">
        <div className="studio-room">
          <img
            src="/studio/room-1344.webp"
            srcSet="/studio/room-960.webp 960w, /studio/room-1344.webp 1344w"
            sizes="(min-width: 768px) 100vw, 720px"
            width={1344}
            height={756}
            loading="lazy"
            alt={ar ? 'تصوّر فنّي لاستوديو بأرفف بدل مضاءة على الجانبين' : 'Illustration of a studio with lit suit racks on both sides'}
          />
          {SPOTS.map(([id, x, y]) => {
            const i = SUITS.findIndex((s) => s[0] === id);
            return (
              <button key={id} type="button" className="studio-spot" style={{ left: `${x}%`, top: `${y}%` }} aria-label={label(i)} onClick={() => open(id)}>
                <span dir={ar ? 'rtl' : 'ltr'}>{label(i)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="studio-rail shell">
        {SUITS.map(([id], i) => (
          <li key={id}>
            <button type="button" onClick={() => open(id)}>
              <img src={`/studio/${id}-432.webp`} width={432} height={576} loading="lazy" alt="" aria-hidden="true" />
              <span>{label(i)}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="studio-view"
        aria-label={label(index)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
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
          <img src={`/studio/${suit[0]}.webp`} width={864} height={1152} alt={label(index)} loading="lazy"
            decoding="async"
            draggable={false} />
          <figcaption aria-live="polite">{label(index)}</figcaption>
        </figure>
        <div className="studio-controls">
          <button type="button" onClick={() => turn(-1)}>{ar ? 'السابق' : 'Previous'}</button>
          <button type="button" autoFocus onClick={() => dialog.current?.close()}>{ar ? 'إغلاق' : 'Close'}</button>
          <button type="button" onClick={() => turn(1)}>{ar ? 'التالي' : 'Next'}</button>
        </div>
      </dialog>
    </>
  );
}
