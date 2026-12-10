'use client';

import { useEffect, useRef } from 'react';

/** A soft light that follows a mouse pointer across the page. Absent on touch. */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    let tx = x;
    let ty = y;
    node.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
    const tick = () => {
      frame = 0;
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      node.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      // Once the light has caught up, the loop stops. It restarts on the next
      // pointer move, so an idle page runs no animation frames at all.
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      tx = event.clientX;
      ty = event.clientY;
      node.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return <div ref={ref} className="cursor-glow" aria-hidden />;
}
