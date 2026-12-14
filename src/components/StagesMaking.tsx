'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';

type Stage = { n: number; name: string; body: string };

type Props = {
  stages: Stage[];
  alt: string;
  caption: string;
  pauseLabel: string;
};

/** Zoom, the point it closes in on, and the tailor's marks, in the photograph's own 864x1152 space. */
const VIEWS = [
  { scale: 1, origin: '50% 30%', marks: ['M232 322H634M232 308v28M634 308v28', 'M668 325V842M654 325h28M654 842h28', 'M302 628H566M302 614v28M566 614v28'] },
  { scale: 1.9, origin: '27% 57%', marks: ['M170 650a80 80 0 1 0 160 0a80 80 0 1 0-160 0', 'M205 620l90 60M205 650l60 40M235 610l60 40'] },
  { scale: 1.7, origin: '50% 36%', marks: ['M370 250L345 292L292 306Q305 480 388 615', 'M492 250L520 292L572 304Q560 480 464 615'] },
  { scale: 1.4, origin: '50% 34%', marks: ['M240 370l50-22M624 370l-50-22', 'M300 570l46-10M565 570l-46-10', 'M433 250V520'] },
  { scale: 1.8, origin: '50% 54%', marks: ['M366 627a22 22 0 1 0 44 0a22 22 0 1 0-44 0', 'M416 557a17 17 0 1 0 34 0a17 17 0 1 0-34 0', 'M416 608a17 17 0 1 0 34 0a17 17 0 1 0-34 0', 'M416 660a17 17 0 1 0 34 0a17 17 0 1 0-34 0'] },
];

const LENS = 170;

export default function StagesMaking({ stages, alt, caption, pauseLabel }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const view = VIEWS[active] ?? VIEWS[0]!;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { threshold: 0.3 });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const magnify = (event: PointerEvent<HTMLDivElement>) => {
    const glass = lens.current;
    const image = photo.current;
    if (!glass || !image) return;
    const frame = event.currentTarget.getBoundingClientRect();
    const shot = image.getBoundingClientRect();
    const width = shot.width * 2.2;
    const height = shot.height * 2.2;
    const x = (event.clientX - shot.left) / shot.width;
    const y = (event.clientY - shot.top) / shot.height;
    glass.style.translate = `${event.clientX - frame.left - LENS / 2}px ${event.clientY - frame.top - LENS / 2}px`;
    glass.style.backgroundSize = `${width}px ${height}px`;
    glass.style.backgroundPosition = `${LENS / 2 - x * width}px ${LENS / 2 - y * height}px`;
    setHeld(true);
  };

  return (
    <div ref={root} className="mt-10 grid gap-8 md:grid-cols-2 md:items-center md:gap-14">
      <div
        className="keep-dark making-figure"
        onPointerMove={magnify}
        onPointerDown={magnify}
        onPointerLeave={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        <div className="making-camera" style={{ transform: `scale(${view.scale})`, transformOrigin: view.origin }}>
          <img ref={photo} src="/studio/velvet.webp" width={864} height={1152} loading="lazy" alt={alt} />
          <svg key={active} viewBox="0 0 864 1152" aria-hidden>
            {view.marks.map((d) => (
              <path key={d} d={d} pathLength={1} />
            ))}
          </svg>
        </div>
        <div ref={lens} className="making-lens" style={{ width: LENS, height: LENS, opacity: held ? 1 : 0 }} aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span dir="ltr" className="numeral bg-ivory/70 px-2 py-1 text-[11px] text-brass backdrop-blur-sm">
            {String(active + 1).padStart(2, '0')} / 05
          </span>
          <span className="bg-ivory/70 px-2 py-1 text-[10px] uppercase tracking-[0.3em] text-ink/70">{caption}</span>
        </div>
      </div>

      <div>
        <ol className="border-t border-stone">
          {stages.map((stage, index) => (
            <li key={stage.n} className="relative border-b border-stone">
              <h3>
                <button type="button" className="making-step" aria-current={index === active ? 'step' : undefined} onClick={() => setActive(index)}>
                  <span className="numeral w-8 shrink-0 text-sm text-brass">{String(stage.n).padStart(2, '0')}</span>
                  <span className="text-xl md:text-2xl">{stage.name}</span>
                </button>
              </h3>
              <p className={`pb-5 ps-[3.25rem] text-sm leading-relaxed ${index === active ? 'text-ink/80' : 'text-ink/50'}`}>{stage.body}</p>
              {index === active && (
                <span
                  className="making-progress"
                  style={{ animationPlayState: paused || held || !inView ? 'paused' : 'running' }}
                  onAnimationEnd={() => setActive((index + 1) % stages.length)}
                  aria-hidden
                />
              )}
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-ghost mt-5" aria-pressed={paused} onClick={() => setPaused(!paused)}>
          <span aria-hidden>{paused ? '▶' : '❚❚'}</span>
          {pauseLabel}
        </button>
      </div>
    </div>
  );
}
