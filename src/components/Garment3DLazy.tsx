'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

/**
 * Holds the WebGL garment back until it is worth paying for.
 *
 * The three.js bundle is a large download and a long parse. Mounting Garment3D
 * straight away puts that work on the path to first paint, so this wrapper shows
 * the same licensed photograph the panel falls back to, and only mounts the
 * canvas component once the panel is close to the viewport or the page has gone
 * idle. The photograph stays as the fallback either way.
 */
const Garment3D = dynamic(() => import('./Garment3D'), { ssr: false });

type Props = {
  posterSrc: string;
  posterSrcSet?: string;
  alt: string;
  className?: string;
  label?: string;
  hint?: string;
  stage?: number;
  showOverlay?: boolean;
};

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

export default function Garment3DLazy({ className = '', ...rest }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      setMounted(true);
    };

    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) show();
      },
      { rootMargin: '900px' },
    );
    watcher.observe(host);

    const idleWindow = window as IdleWindow;
    let idleHandle = 0;
    let timer = 0;
    if (typeof idleWindow.requestIdleCallback === 'function') {
      idleHandle = idleWindow.requestIdleCallback(show, { timeout: 4000 });
    } else {
      timer = window.setTimeout(show, 2500);
    }

    return () => {
      watcher.disconnect();
      if (idleHandle && typeof idleWindow.cancelIdleCallback === 'function') idleWindow.cancelIdleCallback(idleHandle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`}>
      {mounted ? (
        <Garment3D {...rest} className="h-full w-full" />
      ) : (
        <img
          src={rest.posterSrc}
          srcSet={rest.posterSrcSet}
          alt={rest.alt}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
