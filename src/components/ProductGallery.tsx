'use client';

import { useRef, useState } from 'react';
import ZoomPan from './ZoomPan';

export interface GalleryView {
  label: string;
  x: number;
  y: number;
  scale: number;
}

/**
 * One photograph, inspected several ways: the full piece and close crops of it.
 * The thumbnails pick a view; the expand button opens it full screen.
 */
export default function ProductGallery({
  src,
  srcSet,
  alt,
  views,
  labels,
}: {
  src: string;
  srcSet: string;
  alt: string;
  views: GalleryView[];
  labels: { expand: string; close: string; previous: string; next: string };
}) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement | null>(null);
  const touch = useRef(0);
  const view = views[index] ?? views[0]!;
  const step = (by: number) => setIndex((current) => (current + by + views.length) % views.length);

  const image = (item: GalleryView, sizes: string) => (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={`${alt} — ${item.label}`}
      className="h-full w-full object-cover"
      style={{ transform: item.scale === 1 ? undefined : `scale(${item.scale})`, transformOrigin: `${item.x}% ${item.y}%` }}
    />
  );

  return (
    <div className="pdp-gallery">
      <div className="pdp-thumbs">
        {views.map((item, i) => (
          <button key={item.label} type="button" onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={item.label} title={item.label}>
            <span>{image(item, '96px')}</span>
          </button>
        ))}
      </div>

      <div
        className="pdp-stage"
        onTouchStart={(event) => {
          touch.current = event.touches[0]!.clientX;
        }}
        onTouchEnd={(event) => {
          const moved = event.changedTouches[0]!.clientX - touch.current;
          if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
        }}
      >
        {view.scale === 1 ? (
          <ZoomPan className="h-full w-full overflow-hidden">{image(view, '(min-width: 1024px) 44vw, 92vw')}</ZoomPan>
        ) : (
          <div className="h-full w-full overflow-hidden">{image(view, '(min-width: 1024px) 88vw, 184vw')}</div>
        )}
        <span className="pdp-caption">
          {view.label} · {index + 1}/{views.length}
        </span>
        <button type="button" className="pdp-expand" onClick={() => dialog.current?.showModal()} aria-label={labels.expand} title={labels.expand}>
          ⤢
        </button>
      </div>

      <dialog
        ref={dialog}
        className="pdp-lightbox"
        aria-label={alt}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
      >
        <div className="pdp-lightbox-frame">{image(view, '100vw')}</div>
        <div className="pdp-lightbox-bar">
          <button type="button" onClick={() => step(-1)} aria-label={labels.previous}>‹</button>
          <span>{view.label}</span>
          <button type="button" onClick={() => step(1)} aria-label={labels.next}>›</button>
          <button type="button" onClick={() => dialog.current?.close()}>{labels.close}</button>
        </div>
      </dialog>
    </div>
  );
}
