import { cookies } from 'next/headers';
import { LOCALE_COOKIE } from './strings';
import type { Locale } from './types';

export * from './strings';

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return value === 'ar' ? 'ar' : 'en';
}
