'use client';

import { useEffect, useRef } from 'react';

/**
 * The shop behind the headline: a long wall of tailoring, lit from a ceiling
 * track. Folded shirts and ties on the shelves, a brass rail of suits that
 * sway on their hangers, a polished floor. Drawn, not photographed, so it is
 * light and always sharp. Three layers drift against the pointer for depth.
 */

const FABRICS = [
  { id: 'f-black', a: '#1a1a1d', b: '#050506', lapel: '#0b0b0d', tie: '#2a2a30' },
  { id: 'f-char', a: '#3a3d45', b: '#16171b', lapel: '#22242a', tie: '#6e1427' },
  { id: 'f-navy', a: '#26385f', b: '#0c1426', lapel: '#101a31', tie: '#8f7a52' },
  { id: 'f-grey', a: '#6a6e78', b: '#2b2d33', lapel: '#3a3d45', tie: '#161618' },
  { id: 'f-brown', a: '#4b3a2c', b: '#1b140f', lapel: '#2a1f17', tie: '#d9b97a' },
] as const;

const ORDER = [0, 2, 1, 0, 3, 0, 4, 1, 0, 2];

function Suit({ x, fabric, i, scale }: { x: number; fabric: (typeof FABRICS)[number]; i: number; scale: number }) {
  return (
    <g transform={`translate(${x} 262) scale(${scale})`}>
      <g className="suit-sway" style={{ transformOrigin: '0px 0px', ['--d' as string]: `${-i * 0.7}s` }}>
      <path d="M0 -12 a7 7 0 1 1 7 7 L0 4" fill="none" stroke="#d9b97a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-62 44 L0 8 L62 44" fill="none" stroke="#6b5233" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* trousers, hung behind the jacket */}
      <path d="M-40 300 L-44 560 L-6 560 L-2 300Z M2 300 L6 560 L44 560 L40 300Z" fill={`url(#${fabric.id}-d)`} />
      <path d="M-24 300 V560 M24 300 V560" stroke="rgba(255,255,255,0.08)" strokeWidth="1.4" />
      {/* jacket */}
      <path
        d="M-16 32 L-58 46 Q-70 54 -68 82 L-64 254 L-46 256 L-44 112 L-42 330 L42 330 L44 112 L46 256 L64 254 L68 82 Q70 54 58 46 L16 32 L0 74Z"
        fill={`url(#${fabric.id})`}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="1"
      />
      <path d="M-16 32 L-36 82 L-14 120 L0 156 L0 74Z" fill={fabric.lapel} />
      <path d="M16 32 L36 82 L14 120 L0 156 L0 74Z" fill={fabric.lapel} opacity="0.92" />
      <path d="M-16 32 L16 32 L0 156Z" fill="#f1eee7" opacity="0.94" />
      <path d="M-4.5 40 L4.5 40 L7 118 L0 134 L-7 118Z" fill={fabric.tie} />
      <circle cx="0" cy="176" r="3" fill="#000" opacity="0.55" />
      <circle cx="0" cy="214" r="3" fill="#000" opacity="0.55" />
      <path d="M26 128 l14 -2 l-3 9 l-11 1Z" fill="#f4f1ea" opacity="0.9" />
      <path d="M-42 330 H42" stroke="rgba(255,255,255,0.08)" />
      <path d="M-52 60 Q-58 140 -54 250" stroke="rgba(255,255,255,0.1)" strokeWidth="2" fill="none" />
      </g>
    </g>
  );
}

function Shelf() {
  const shirts = ['#f2efe8', '#e7e2d6', '#cfd7e4', '#bcc3cf', '#f2efe8', '#dcd5c4'];
  return (
    <g>
      {[0, 1].map((band) => (
        <g key={band} transform={`translate(0 ${band * 92})`}>
          <rect x="0" y="52" width="1600" height="84" fill="url(#niche)" />
          <rect x="0" y="134" width="1600" height="5" fill="url(#brass)" />
          {Array.from({ length: 14 }).map((_, k) => {
            const x = 40 + k * 115;
            const tone = shirts[(k + band * 2) % shirts.length] ?? '#f2efe8';
            return (
              <g key={k}>
                {[0, 1, 2, 3].map((n) => (
                  <rect key={n} x={x} y={122 - n * 14} width="74" height="12" rx="4" fill={tone} opacity={0.92 - n * 0.05} />
                ))}
                {k % 3 === 1 ? (
                  <g transform={`translate(${x + 84} 94)`}>
                    <rect width="16" height="42" rx="5" fill={FABRICS[(k + band) % 5]?.tie ?? '#222'} />
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

export default function BoutiqueBackdrop() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      tx = event.clientX / window.innerWidth - 0.5;
      ty = event.clientY / window.innerHeight - 0.5;
    };
    const tick = () => {
      x += (tx - x) * 0.05;
      y += (ty - y) * 0.05;
      node.style.setProperty('--px', x.toFixed(4));
      node.style.setProperty('--py', y.toFixed(4));
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  const xs = ORDER.map((_, i) => 110 + i * 158);
  const spots = [130, 420, 720, 1020, 1320, 1530];

  return (
    <div ref={ref} className="boutique" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="boutique-svg">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a140e" />
            <stop offset="1" stopColor="#0b0a09" />
          </linearGradient>
          <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0d9a2" />
            <stop offset="0.5" stopColor="#b8924d" />
            <stop offset="1" stopColor="#6b5233" />
          </linearGradient>
          <linearGradient id="niche" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a1d10" />
            <stop offset="1" stopColor="#120d08" />
          </linearGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffeccb" stopOpacity="0.3" />
            <stop offset="1" stopColor="#ffeccb" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1712" />
            <stop offset="1" stopColor="#060504" />
          </linearGradient>
          {FABRICS.map((f) => (
            <g key={f.id}>
              <linearGradient id={f.id} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={f.a} />
                <stop offset="1" stopColor={f.b} />
              </linearGradient>
              <linearGradient id={`${f.id}-d`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={f.b} />
                <stop offset="1" stopColor={f.a} stopOpacity="0.7" />
              </linearGradient>
            </g>
          ))}
        </defs>

        <g className="layer-back">
          <rect width="1600" height="900" fill="url(#wall)" />
          {Array.from({ length: 64 }).map((_, i) => (
            <rect key={i} x={i * 25} y="0" width="1" height="820" fill="#fff" opacity="0.025" />
          ))}
          {[0, 400, 800, 1200, 1600].map((x) => (
            <rect key={x} x={x - 2} y="40" width="4" height="780" fill="url(#brass)" opacity="0.55" />
          ))}
          <Shelf />
        </g>

        <g className="layer-mid">
          <rect x="0" y="22" width="1600" height="6" fill="url(#brass)" opacity="0.7" />
          {spots.map((x, i) => (
            <g key={x}>
              <rect x={x - 8} y="28" width="16" height="12" rx="3" fill="#2b2620" />
              <ellipse cx={x} cy="42" rx="12" ry="4" fill="#ffeccb" opacity="0.9" />
              <path className="cone" style={{ ['--d' as string]: `${i * 0.9}s` }} d={`M${x - 10} 44 L${x - 150} 820 L${x + 150} 820 L${x + 10} 44Z`} fill="url(#cone)" />
            </g>
          ))}
          <rect x="0" y="252" width="1600" height="7" rx="3.5" fill="url(#brass)" />
          {xs.map((x, i) => (
            <Suit key={x} x={x} i={i} scale={0.94 + ((i * 7) % 5) * 0.015} fabric={FABRICS[ORDER[i] ?? 0] as (typeof FABRICS)[number]} />
          ))}
        </g>

        <g className="layer-front">
          <rect x="0" y="816" width="1600" height="84" fill="url(#floor)" />
          <rect x="0" y="814" width="1600" height="3" fill="url(#brass)" opacity="0.6" />
          {spots.map((x) => (
            <ellipse key={x} cx={x} cy="850" rx="170" ry="14" fill="#ffeccb" opacity="0.06" />
          ))}
        </g>
      </svg>
      <span className="boutique-vignette" />
    </div>
  );
}
