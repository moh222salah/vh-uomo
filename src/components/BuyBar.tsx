'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/** Keeps the price and the way back to the size picker in reach once the form scrolls away. */
export default function BuyBar({ name, price, action, targetId }: { name: string; price: string; action: string; targetId: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    // A scroll listener rather than an observer: a fast jump from below the screen to above it
    // never crosses the viewport, so an observer would not report it.
    const update = () => setShown(target.getBoundingClientRect().bottom < 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [targetId]);

  if (!shown) return null;
  // Portal to the body: the page transition's transform would otherwise pin the bar to the page, not the screen.
  return createPortal(
    <div className="pdp-buybar">
      <div>
        <b>{name}</b>
        <span>{price}</span>
      </div>
      <button type="button" className="btn" onClick={() => document.getElementById(targetId)?.scrollIntoView({ block: 'center' })}>
        {action}
      </button>
    </div>,
    document.body,
  );
}
