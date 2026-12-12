'use client';

import { useEffect, useRef, useState } from 'react';

/** Counts a number up once it scrolls into view. Shows the final value without motion. */
export default function CountUp({ to, className = '' }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      setValue(0);
      const start = performance.now();
      const run = (now: number) => {
        const k = Math.min(1, (now - start) / 1600);
        setValue(Math.round(to * (1 - Math.pow(1 - k, 4))));
        if (k < 1) frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);

  return <span ref={ref} className={className}>{value}</span>;
}
