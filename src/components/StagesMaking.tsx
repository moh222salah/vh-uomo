'use client';

import { useEffect, useRef, useState } from 'react';

type Stage = { n: number; name: string; body: string };

type Props = {
  stages: Stage[];
  alt: string;
  caption: string;
};

/** Where the camera sits on the photograph at each stage: zoom, then the point it closes in on. */
const VIEWS = [
  { scale: 1, origin: '50% 30%' }, // measurement: the whole figure
  { scale: 2.1, origin: '14% 55%' }, // cloth: the weave of the sleeve
  { scale: 1.7, origin: '50% 30%' }, // cutting: collar and lapels
  { scale: 1.9, origin: '24% 24%' }, // fitting: the shoulder
  { scale: 2, origin: '46% 64%' }, // finishing: buttons and buttonholes
];

/**
 * The five stages of the making, with the suit held beside them. Scrolling the
 * list moves the camera: measurement, cloth, cutting, fitting, finishing.
 */
export default function StagesMaking({ stages, alt, caption }: Props) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.stage);
          if (!Number.isNaN(index)) setActive(index);
        }
      },
      { rootMargin: '-62% 0px -22% 0px', threshold: 0 },
    );
    for (const item of items.current) if (item) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start md:gap-12">
      <div className="sticky top-16 z-10 md:top-24">
        <div className="relative aspect-[5/4] overflow-hidden border border-stone bg-ivory md:aspect-[4/5]">
          <img
            src="/studio/velvet.webp"
            width={864}
            height={1152}
            loading="lazy"
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover object-[50%_20%] transition-[transform,transform-origin] duration-1000 ease-out motion-reduce:transition-none"
            style={{ transform: `scale(${VIEWS[active]?.scale ?? 1})`, transformOrigin: VIEWS[active]?.origin }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-baseline justify-between p-3">
            <span dir="ltr" className="numeral bg-ivory/70 px-2 py-1 text-[11px] text-brass backdrop-blur-sm">
              {String(active + 1).padStart(2, '0')} / 05
            </span>
            <span className="text-[9px] uppercase tracking-[0.3em] text-ink/45">{caption}</span>
          </div>
        </div>
      </div>

      <ol className="divide-y divide-stone border-t border-stone">
        {stages.map((stage, index) => (
          <li
            key={stage.n}
            data-stage={index}
            aria-current={index === active ? 'step' : undefined}
            ref={(element) => {
              items.current[index] = element;
            }}
            className={`group flex gap-5 py-6 transition-opacity md:gap-8 ${index === active ? 'opacity-100' : 'opacity-60'}`}
          >
            <span className="numeral mt-1 w-8 shrink-0 text-sm text-brass">{String(stage.n).padStart(2, '0')}</span>
            <div>
              <h3 className={`text-xl transition-colors ${index === active ? 'text-brass' : 'group-hover:text-brass'}`}>
                {stage.name}
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink/55">{stage.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
