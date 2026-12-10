'use client';

import { useRef } from 'react';

/** Hover-to-inspect: the photograph magnifies towards the pointer, so cloth and stitching can be examined. */
export default function ZoomPan({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--zx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty('--zy', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };
  return (
    <div ref={ref} onPointerMove={move} className={`zoom-pan ${className}`}>
      {children}
    </div>
  );
}
