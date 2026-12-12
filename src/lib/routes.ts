/**
 * The public address of every page, in both languages.
 *
 * Arabic paths are the maison's public addresses, and English lives under `/en`.
 * Next's router cannot match non-ASCII folders, so an Arabic request is rewritten
 * onto an internal English route and an English request is rewritten onto the same
 * route with the English locale pinned. The table below is the single source for
 * that mapping: the middleware rewrites with it and the metadata layer builds
 * canonicals, hreflang alternates and the sitemap from it, so a page can never
 * advertise an address the router does not serve.
 */
import type { Locale } from './types';

export interface RoutePair {
  /** The Arabic public path. A path ending in `/` is a prefix pair. */
  ar: string;
  /** The internal route folder Next serves. */
  internal: string;
}

export const ROUTES: RoutePair[] = [
  { ar: '/المجموعات', internal: '/collections' },
  { ar: '/المجموعات/', internal: '/collections/' },
  { ar: '/المنتج/', internal: '/product/' },
  { ar: '/الأتيليه', internal: '/atelier' },
  { ar: '/بريفيه', internal: '/prive' },
  { ar: '/السلة', internal: '/cart' },
  { ar: '/الدفع/تم/', internal: '/checkout/success/' },
  { ar: '/الدفع', internal: '/checkout' },
  { ar: '/حسابي/دخول', internal: '/account/login' },
  { ar: '/حسابي/تسجيل', internal: '/account/register' },
  { ar: '/حسابي', internal: '/account' },
  { ar: '/الإرجاع', internal: '/returns' },
  { ar: '/المصدر', internal: '/provenance' },
  { ar: '/الإدارة/الطلبات/', internal: '/console/orders/' },
  { ar: '/الإدارة/الطلبات', internal: '/console/orders' },
  { ar: '/الإدارة/المنتجات/', internal: '/console/products/' },
  { ar: '/الإدارة/المنتجات', internal: '/console/products' },
  { ar: '/الإدارة/الخامات', internal: '/console/fabrics' },
  { ar: '/الإدارة/المخزون', internal: '/console/stock' },
  { ar: '/الإدارة', internal: '/console' },
  { ar: '/الإدارة/', internal: '/console/' },
];

/** The prefix for the English address space. */
export const EN_PREFIX = '/en';

type Side = 'ar' | 'internal';

/**
 * Exact paths are checked across the whole table first, then the prefix pairs,
 * so `/الإدارة/المخزون` never gets claimed by the `/الإدارة/` prefix.
 */
function match(pathname: string, side: Side): string | null {
  const other: Side = side === 'ar' ? 'internal' : 'ar';
  for (const pair of ROUTES) {
    if (!pair[side].endsWith('/') && pair[side] === pathname) return pair[other];
  }
  for (const pair of ROUTES) {
    if (pair[side].endsWith('/') && pathname.startsWith(pair[side])) {
      return `${pair[other]}${pathname.slice(pair[side].length)}`;
    }
  }
  return null;
}

/** Internal route to the Arabic public path, or null when the route has none. */
export function toArabic(pathname: string): string | null {
  return match(pathname, 'internal');
}

/** Arabic public path to the internal route, or null when it is not an Arabic address. */
export function toInternal(pathname: string): string | null {
  return match(pathname, 'ar');
}

/** The Arabic public path for an internal route, falling back to the internal path itself. */
export function arabicPath(internal: string): string {
  return toArabic(internal) ?? internal;
}

/** The English public path for an internal route. The home page is `/en`. */
export function englishPath(internal: string): string {
  const path = internal === '/' ? '' : internal;
  return `${EN_PREFIX}${path}`;
}

/** The public path a visitor sees for an internal route, in one locale. */
export function publicPath(internal: string, locale: Locale): string {
  return locale === 'ar' ? arabicPath(internal) : englishPath(internal);
}

/**
 * Strips the English prefix. Returns the internal route a `/en/...` address points
 * at, or null when the path is not in the English space.
 */
export function internalFromEnglish(pathname: string): string | null {
  if (pathname === EN_PREFIX) return '/';
  if (pathname.startsWith(`${EN_PREFIX}/`)) return pathname.slice(EN_PREFIX.length) || '/';
  return null;
}
