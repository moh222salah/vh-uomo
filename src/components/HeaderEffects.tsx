'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Two small jobs for the header: it settles into a slimmer, more opaque bar once the page has
 * scrolled, and the phone menu closes when a link is followed or Escape is pressed.
 */
export default function HeaderEffects() {
  const pathname = usePathname();

  useEffect(() => {
    document.querySelectorAll('.mobile-menu[open]').forEach((menu) => menu.removeAttribute('open'));
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const settle = () => {
      if (window.scrollY > 24) root.setAttribute('data-scrolled', '');
      else root.removeAttribute('data-scrolled');
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') document.querySelectorAll('.mobile-menu[open]').forEach((menu) => menu.removeAttribute('open'));
    };
    settle();
    window.addEventListener('scroll', settle, { passive: true });
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', settle);
      window.removeEventListener('keydown', escape);
      root.removeAttribute('data-scrolled');
    };
  }, []);

  return null;
}
