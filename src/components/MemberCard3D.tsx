'use client';

import { useRef } from 'react';

/**
 * A VH Prive membership card in CSS 3D. It floats on its own, follows the
 * pointer over it, and shows its reverse when turned (click, tap or Enter).
 */
export default function MemberCard3D({ front, back, hint }: { front: string; back: string; hint: string }) {
  const card = useRef<HTMLButtonElement | null>(null);

  const move = (event: React.PointerEvent<HTMLButtonElement>) => {
    const node = card.current;
    if (!node || event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width - 0.5) * 22}deg`);
    node.style.setProperty('--my', `${(0.5 - (event.clientY - rect.top) / rect.height) * 16}deg`);
  };
  const reset = () => {
    card.current?.style.setProperty('--mx', '0deg');
    card.current?.style.setProperty('--my', '0deg');
  };
  const flip = () => card.current?.classList.toggle('is-flipped');

  return (
    <div className="member-scene">
      <button
        ref={card}
        type="button"
        className="member-card"
        onClick={flip}
        onPointerMove={move}
        onPointerLeave={reset}
        aria-label={`${front} / ${back}`}
      >
        <span className="member-face member-front">
          <span className="font-display text-3xl tracking-[0.2em]">VH</span>
          <span className="text-[9px] uppercase tracking-[0.5em] text-brass">{front}</span>
        </span>
        <span className="member-face member-back">
          <span className="member-stripe" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-ink/60">{back}</span>
        </span>
      </button>
      <p className="mt-6 text-center text-[10px] uppercase tracking-[0.34em] text-ink/40">{hint}</p>
    </div>
  );
}
