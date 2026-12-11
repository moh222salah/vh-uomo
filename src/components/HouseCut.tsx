'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The house cut, drawn on a photograph instead of modelled in 3D.
 *
 * The panel is a real macro photograph of a tailored lapel. Over it, the chalk
 * outline of the jacket is drawn on, then the pattern pieces land on the outline
 * and the seams are stitched, so the visitor watches a garment being cut in front
 * of them. The pieces are filled with the same photograph, so every piece carries
 * the cloth it was cut from.
 *
 * Why not WebGL: the protocol allows 3D only for the signature moment and only
 * from licensed glTF models, never from code-generated shapes that read as a doll.
 * There is no licensed jacket model here, and a procedural one read as a low-poly
 * figure. A photograph of the real thing clears a higher bar, weighs nothing, and
 * cannot fail on a phone without a GPU. See DECISIONS.md, D-10.
 */

type Piece = {
  /** Points of the pattern piece in the 400 x 500 panel space. */
  points: string;
  /** Where the piece comes from before it is laid on the cut. */
  from: [number, number, number];
  delay: number;
  kind: 'cloth' | 'facing';
};

// A jacket front, cut into the pieces a tailor actually cuts.
const PIECES: Piece[] = [
  { points: '118,132 178,110 198,246 152,302 142,430 106,430 102,214', from: [-150, -90, -14], delay: 260, kind: 'cloth' },
  { points: '282,132 222,110 202,246 248,302 258,430 294,430 298,214', from: [150, -90, 14], delay: 260, kind: 'cloth' },
  { points: '178,110 198,246 172,262 156,150', from: [-70, -190, -26], delay: 620, kind: 'facing' },
  { points: '222,110 202,246 228,262 244,150', from: [70, -190, 26], delay: 620, kind: 'facing' },
  { points: '178,110 222,110 226,138 174,138', from: [0, -230, 8], delay: 840, kind: 'facing' },
  { points: '142,330 176,330 176,352 142,352', from: [-120, 120, 12], delay: 980, kind: 'cloth' },
];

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
          <linearGradient id="vh-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="55%" stopColor="#0b0a09" stopOpacity="0" />
            <stop offset="100%" stopColor="#0b0a09" stopOpacity="0.72" />
          </linearGradient>
        </defs>

        {PIECES.map((piece, index) => (
          <polygon
            key={index}
            points={piece.points}
            className={`cut-piece cut-piece-${piece.kind}`}
            style={{
              ['--dx' as string]: `${piece.from[0]}px`,
              ['--dy' as string]: `${piece.from[1]}px`,
              ['--rot' as string]: `${piece.from[2]}deg`,
              transitionDelay: `${piece.delay}ms`,
            }}
          />
        ))}

        <path d={OUTLINE} className="cut-outline" pathLength={1} />
        <path d={ROLL} className="cut-roll" pathLength={1} />
        <path d={SEAM} className="cut-seam" pathLength={1} />

        <g className="cut-ticks">
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1="64" x2={i % 5 === 0 ? 52 : 58} y1={150 + i * 24} y2={150 + i * 24} />
          ))}
        </g>

        <rect x="0" y="330" width="400" height="170" fill="url(#vh-fade)" />
      </svg>

      <div className="cut-caption">
        <span className="cut-caption-label">{label}</span>
        <span className="cut-caption-hint">{hint}</span>
      </div>
    </div>
  );
}
