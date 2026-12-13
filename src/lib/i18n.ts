import { cookies } from 'next/headers';
import { LOCALE_COOKIE } from './strings';
import type { Locale } from './types';

export * from './strings';

/**
 * English is the default language of the store (the bare root redirects to /en). Arabic keeps
 * its own public URLs and is served when the address is Arabic or the visitor chose it with the
 * language switch.
 */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
}
