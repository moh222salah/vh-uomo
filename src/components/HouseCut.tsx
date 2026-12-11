'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The house cut: a photograph of cloth, with the jacket cut across it in chalk.
 *
 * The panel is a full-bleed photograph of suiting cloth and paper patterns, with no
 * figure in it. Over that, the chalk outline of a jacket front is drawn on, the roll
 * line follows it, and the seams are marked. Nothing is laid over a body, because a
 * silhouette printed across a person reads as a rendering fault rather than as craft.
 *
 * Why not WebGL: the protocol allows 3D only for the signature moment and only
 * from licensed glTF models, never from code-generated shapes that read as a doll.
 * There is no licensed jacket model here, and a procedural one read as a low-poly
 * figure. A photograph of the real thing clears a higher bar, weighs nothing, and
 * cannot fail on a phone without a GPU. See DECISIONS.md, D-10.
 */

// The cut itself: one chalk line from shoulder to hem, drawn as it would be on cloth.
const OUTLINE =
  'M118 132 L178 110 Q200 128 222 110 L282 132 Q296 210 288 300 Q292 366 292 430 L108 430 Q108 366 112 300 Q104 210 118 132 Z';
const ROLL = 'M178 110 Q198 190 198 246 M222 110 Q202 190 202 246';
const SEAM = 'M152 302 Q200 318 248 302 M142 430 Q200 442 258 430 M198 246 L198 430';

export default function HouseCut({
  src,
  srcSet,
  alt,
  label,
  hint,
  className = '',
}: {
  src: string;
  srcSet?: string;
  alt: string;
  label: string;
  hint: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCut(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCut(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(host);
    // The panel is above the fold on most screens; make sure it starts even if the
    // observer never fires because the element was already in view at mount.
    const timer = window.setTimeout(() => setCut(true), 700);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={hostRef} className={`house-cut ${cut ? 'is-cut' : ''} ${className}`}>
      <img
        src={src}
        srcSet={srcSet}
        sizes="(min-width: 1024px) 560px, (min-width: 768px) 42vw, 92vw"
        alt={alt}
        width={800}
        height={1000}
        fetchPriority="high"
        decoding="async"
        className="house-cut-photo"
      />

      <svg className="house-cut-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="vh-cloth" patternUnits="userSpaceOnUse" width="400" height="500" patternTransform="translate(-20 -30) scale(0.88)">
            <image href={src} x="0" y="0" width="400" height="500" preserveAspectRatio="xMidYMid slice" />
          </pattern>
          <radialGradient id="vh-vignette" cx="50%" cy="42%" r="72%">
            <stop offset="55%" stopColor="#08070a" stopOpacity="0" />
            <stop offset="100%" stopColor="#08070a" stopOpacity="0.66" />
          </radialGradient>
          <linearGradient id="vh-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="55%" stopColor="#0b0a09" stopOpacity="0" />
            <stop offset="100%" stopColor="#0b0a09" stopOpacity="0.72" />
          </linearGradient>
        </defs>

        <path d={OUTLINE} className="cut-outline" pathLength={1} />
        <path d={ROLL} className="cut-roll" pathLength={1} />
        <path d={SEAM} className="cut-seam" pathLength={1} />

        <g className="cut-ticks">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1="64" x2={i % 5 === 0 ? 52 : 58} y1={150 + i * 24} y2={150 + i * 24} />
          ))}
        </g>

        <rect x="0" y="0" width="400" height="500" fill="url(#vh-vignette)" />
        <rect x="0" y="330" width="400" height="170" fill="url(#vh-fade)" />
      </svg>

      <div className="cut-caption">
        <span className="cut-caption-label">{label}</span>
        <span className="cut-caption-hint">{hint}</span>
      </div>
    </div>
  );
}
