'use client';

/**
 * A quiet WhatsApp affordance fixed to the bottom corner on every page.
 * It never carries an empty message: pages set a contextual one through
 * <WhatsAppMessage />, otherwise a short general line is used.
 */

import { shopWhatsAppNumber, whatsAppHref } from '@/lib/whatsapp';
import { useWhatsApp } from './WhatsAppContext';

const GENERAL = {
  ar: 'مرحباً، عندي استفسار عن VH أومو.',
  en: 'Hello, I have a question about VH Uomo.',
};

export default function FloatingWhatsApp() {
  const { locale, message } = useWhatsApp();
  const number = shopWhatsAppNumber();
  if (!number) return null;
  const ar = locale === 'ar';
  const text = message ?? GENERAL[locale];
  return (
    <aside
      aria-label={ar ? 'واتساب المتجر' : 'Shop WhatsApp'}
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] end-3 z-20 sm:end-6"
    >
      <a
        href={whatsAppHref(number, text)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ar ? 'تواصل مع المتجر على واتساب' : 'Message the shop on WhatsApp'}
        title={ar ? 'واتساب' : 'WhatsApp'}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-ivory/95 text-ink shadow-[0_1px_10px_rgba(24,22,20,0.10)] backdrop-blur transition-colors hover:border-brass hover:text-brass focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
      >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.5a8.4 8.4 0 1 1 15.5-4.4Z" />
        <path d="M8.8 8.2c.4-.6 1.4-.5 1.7.2l.5 1.2c.1.3.1.6-.1.8l-.5.6a6 6 0 0 0 2.6 2.6l.6-.5c.2-.2.5-.2.8-.1l1.2.5c.7.3.8 1.3.2 1.7-.9.7-2.1.9-3.2.4-2.3-1-4.1-2.8-5.1-5.1-.5-1.1-.3-2.3.4-3.2Z" />
      </svg>
      </a>
    </aside>
  );
}
