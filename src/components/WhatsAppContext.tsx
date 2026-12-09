'use client';

/**
 * Carries the page-specific WhatsApp message to the floating action in the layout.
 * A page drops <WhatsAppMessage text="..." /> and the fixed button picks it up;
 * pages that say nothing fall back to a short general line.
 */

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Locale } from '@/lib/types';

type WhatsAppContextValue = {
  locale: Locale;
  message: string | null;
  setMessage: (text: string | null) => void;
};

const WhatsAppContext = createContext<WhatsAppContextValue>({
  locale: 'en',
  message: null,
  setMessage: () => {},
});

export function WhatsAppProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const value = useMemo(() => ({ locale, message, setMessage }), [locale, message]);
  return <WhatsAppContext.Provider value={value}>{children}</WhatsAppContext.Provider>;
}

export function useWhatsApp() {
  return useContext(WhatsAppContext);
}

/** Sets the message for the floating action while this page is on screen. */
export function WhatsAppMessage({ text }: { text: string }) {
  const { setMessage } = useWhatsApp();
  useEffect(() => {
    setMessage(text);
    return () => setMessage(null);
  }, [text, setMessage]);
  return null;
}
