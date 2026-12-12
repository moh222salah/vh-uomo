import { cookies } from 'next/headers';
import { LOCALE_COOKIE } from './strings';
import type { Locale } from './types';

export * from './strings';

/**
 * Arabic is the default language of the store: its public URLs are Arabic, its audience is
 * Egyptian and its copy was written in Arabic first. English is served when the visitor asks
 * for it, through the language switch or the ?lang=en address of the page.
 */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'ar';
}
