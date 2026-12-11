'use client';

import { useEffect, useRef, useState } from 'react';

type Stage = { n: number; name: string; body: string };
type Frame = { src: string; srcSet: string; alt: string };

type Props = {
  stages: Stage[];
  frames: Frame[];
  caption: string;
};

/**
 * The five stages of the making, with the work itself held beside them.
 *
 * Each stage is a real photograph of that stage of the trade (measuring, choosing
 * the cloth, the cutting table, the fitting, the finished lapel), and scrolling the
 * list turns the frame. Photographs of the trade instead of a modelled garment:
 * see DECISIONS.md, D-10.
 */
export default function StagesMaking({ stages, frames, caption }: Props) {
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
        <div className="relative aspect-[5/4] overflow-hidden border border-stone bg-mist md:aspect-[4/5]">
          {frames.map((frame, index) => (
            <img
              key={frame.src}
              src={frame.src}
              srcSet={frame.srcSet}
              sizes="(min-width: 1024px) 420px, (min-width: 768px) 40vw, 92vw"
              alt={frame.alt}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              aria-hidden={index === active ? undefined : true}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] ease-out ${
                index === active ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'
              }`}
            />
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ivory/85 via-ivory/10 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-baseline justify-between p-3">
            <span dir="ltr" className="numeral bg-ivory/70 px-2 py-1 text-[11px] text-brass backdrop-blur-sm">
              {String(active + 1).padStart(2, '0')} / 05
            </span>
            <span className="text-[9px] uppercase tracking-[0.3em] text-ink/45">{caption}</span>
          </div>
          <p className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-sm text-ink/80">
            {stages[active]?.name}
          </p>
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
