'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type Stage = { n: number; name: string; body: string };

type Props = {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  ctaHref: string;
  stages: Stage[];
  scrollHint: string;
};

/**
 * The five stages of a commission, staged as a pinned scroll scene.
 *
 * The section is taller than the viewport; while it is pinned, scroll progress
 * turns a ring of five 3D panels (CSS 3D, no WebGL) and the copy on the left
 * follows the panel that faces the reader. Without motion (or before hydration)
 * the same content reads as a plain list, so nothing depends on the effect.
 */
export default function StagesShowcase({ eyebrow, title, body, cta, ctaHref, stages, scrollHint }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const count = stages.length;
  const step = 360 / count;

  useEffect(() => {
    const section = sectionRef.current;
    const ring = ringRef.current;
    if (!section || !ring) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setLive(true);

    let frame = 0;
    let current = 0;
    let target = 0;
    let lastActive = -1;

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      target = Math.min(1, Math.max(0, -rect.top / travel));
    };

    const tick = () => {
      current += (target - current) * 0.085;
      if (Math.abs(target - current) < 0.0002) current = target;
      const angle = -current * (count - 1) * step;
      ring.style.setProperty('--ring', `${angle}deg`);
      ring.style.setProperty('--tilt', `${Math.sin(current * Math.PI * 2) * 4}deg`);
      if (barRef.current) barRef.current.style.transform = `scaleY(${current})`;
      const idx = Math.round(current * (count - 1));
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => measure();
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [count, step]);

  const goTo = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY + (index / (count - 1)) * travel;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className={`stages relative border-y border-stone ${live ? 'is-live' : ''}`}
      style={live ? { height: `${count * 90 + 60}vh` } : undefined}
      aria-label={title}
    >
      <div className={live ? 'sticky top-0 flex h-screen items-center overflow-hidden' : 'py-20'}>
        <div className="stages-aurora" aria-hidden />
        <div className="shell relative grid w-full items-center gap-10 md:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">02 — {eyebrow}</p>
            <h2 className="mt-4 text-3xl md:text-[2.8rem] md:leading-[1.05]">{title}</h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink/60">{body}</p>

            <div className="relative mt-9 hidden md:block">
              <div className="absolute inset-y-1 start-0 w-px bg-stone" aria-hidden />
              <span
                ref={barRef}
                className="absolute inset-y-1 start-0 w-px origin-top bg-brass"
                style={{ transform: 'scaleY(0)' }}
                aria-hidden
              />
              <ol className="space-y-1 ps-6">
                {stages.map((stage, i) => (
                  <li key={stage.n}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      className={`group flex w-full items-baseline gap-4 py-2 text-start transition-all duration-500 ${
                        i === active ? 'opacity-100' : 'opacity-35 hover:opacity-70'
                      }`}
                      aria-current={i === active ? 'step' : undefined}
                    >
                      <span className="numeral w-6 text-xs text-brass">{String(stage.n).padStart(2, '0')}</span>
                      <span className="font-display text-xl md:text-2xl">{stage.name}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative mt-5 hidden min-h-[4.5rem] max-w-sm md:block" aria-live="polite">
              {stages.map((stage, i) => (
                <p
                  key={stage.n}
                  className={`absolute inset-x-0 top-0 text-sm leading-relaxed text-ink/70 transition-all duration-700 ${
                    i === active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                  }`}
                >
                  {stage.body}
                </p>
              ))}
            </div>

            <Link href={ctaHref} className="btn btn-ghost mt-9">{cta}</Link>
          </div>

          <div className="stage-scene" aria-hidden={live}>
            <div ref={ringRef} className="stage-ring">
              {stages.map((stage, i) => (
                <article
                  key={stage.n}
                  className={`stage-panel ${i === active ? 'is-active' : ''}`}
                  style={{ ['--i' as string]: i, ['--step' as string]: `${step}deg` }}
                >
                  <header className="flex items-center justify-between">
                    <span className="numeral text-xs text-brass">{String(stage.n).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
                    <span className="stage-dot" />
                  </header>
                  <div className="stage-art">
                    <StageArt n={stage.n} />
                  </div>
                  <footer>
                    <h3 className="text-2xl">{stage.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink/55 md:hidden">{stage.body}</p>
                  </footer>
                </article>
              ))}
            </div>
            {live && <p className="stage-hint">{scrollHint}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Line illustrations, drawn with strokes so they can be traced in on activation. */
function StageArt({ n }: { n: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="presentation">
      <defs>
        <pattern id={`weave-${n}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H6M0 3H6" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        </pattern>
      </defs>
      {n === 1 && (
        <g {...common}>
          <circle className="draw" cx="100" cy="46" r="16" pathLength={1} />
          <path className="draw" pathLength={1} d="M70 160 C70 104 78 78 100 76 C122 78 130 104 130 160" />
          <path className="draw d2" pathLength={1} d="M30 112 C70 138 130 138 170 112" strokeDasharray="2 5" />
          <path className="draw d2" pathLength={1} d="M24 120 C70 150 130 150 176 120" stroke="var(--color-brass)" />
          {Array.from({ length: 19 }).map((_, i) => (
            <path key={i} d={`M${28 + i * 8} ${122 + Math.sin((i / 18) * Math.PI) * 24} v${i % 5 === 0 ? 8 : 4}`} opacity="0.7" />
          ))}
        </g>
      )}
      {n === 2 && (
        <g {...common}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`rotate(${-14 + i * 14} 100 110)`} className="float" style={{ animationDelay: `${i * 0.4}s` }}>
              <rect className="draw" pathLength={1} x="56" y="46" width="88" height="112" rx="3" fill={i === 2 ? `url(#weave-${n})` : 'none'} />
            </g>
          ))}
          <circle cx="100" cy="102" r="3" fill="var(--color-brass)" stroke="none" />
        </g>
      )}
      {n === 3 && (
        <g {...common}>
          <path className="draw" pathLength={1} d="M52 40 L88 34 L96 80 C82 96 70 140 74 168 L44 168 C40 120 46 78 52 40Z" fill={`url(#weave-${n})`} />
          <path className="draw d2" pathLength={1} d="M148 40 L112 34 L104 80 C118 96 130 140 126 168 L156 168 C160 120 154 78 148 40Z" />
          <path className="draw d2" pathLength={1} d="M20 178 H180" strokeDasharray="3 5" stroke="var(--color-brass)" />
          <path className="shear" d="M100 20 V190" stroke="var(--color-brass)" strokeWidth="1" />
        </g>
      )}
      {n === 4 && (
        <g {...common}>
          <path className="draw" pathLength={1} d="M70 38 L100 52 L130 38 L160 62 L150 108 L140 104 L142 170 L58 170 L60 104 L50 108 L40 62Z" />
          <path className="draw d2" pathLength={1} d="M100 52 V170" />
          <path className="draw d2" pathLength={1} d="M100 52 L84 96 L100 118 L116 96Z" />
          <g stroke="var(--color-brass)" strokeWidth="1.6">
            <path className="chalk" d="M62 70 l12 3" />
            <path className="chalk d2" d="M126 90 l12 -3" />
            <path className="chalk d3" d="M70 140 h18" />
          </g>
        </g>
      )}
      {n >= 5 && (
        <g {...common}>
          <circle className="draw" pathLength={1} cx="100" cy="100" r="62" />
          <circle className="draw d2" pathLength={1} cx="100" cy="100" r="50" stroke="var(--color-brass)" />
          <circle className="draw d2" pathLength={1} cx="100" cy="100" r="14" />
          <g className="spin">
            <path d="M80 80 L120 120 M120 80 L80 120" stroke="var(--color-brass)" />
            <circle cx="80" cy="80" r="1.6" />
            <circle cx="120" cy="80" r="1.6" />
            <circle cx="80" cy="120" r="1.6" />
            <circle cx="120" cy="120" r="1.6" />
          </g>
          <path className="draw d3" pathLength={1} d="M100 162 C96 176 110 182 104 194" />
        </g>
      )}
    </svg>
  );
}
