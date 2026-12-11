import { NextResponse, type NextRequest } from 'next/server';

/**
 * Arabic URLs are the public URLs for this store.
 *
 * Each pair is [Arabic public path, internal path]. An Arabic request is rewritten onto the
 * internal page, so the address bar, shared links and search results stay Arabic while the
 * code keeps readable English route folders (Next's router does not match non-ASCII folders).
 * An English request is redirected to its Arabic URL, so every existing link still works.
 */
interface Pair {
  ar: string;
  internal: string;
}

const PATHS: Pair[] = [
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
  { ar: '/الإدارة/المخزون', internal: '/console/stock' },
  { ar: '/الإدارة', internal: '/console' },
  { ar: '/الإدارة/', internal: '/console/' },
];

const LOCALE_COOKIE = 'vh_locale';

/**
 * Paths a client or an old link can guess but that do not exist: the console has no sign-in
 * page of its own, it uses the account sign-in. Without this, /الإدارة/login rewrote onto
 * /console/login, found nothing and returned a 404 with the generic site title. Checked before
 * the pair table, because the prefix pairs would otherwise claim these paths.
 */
const ALIASES: Record<string, string> = {
  '/الإدارة/login': '/حسابي/دخول',
  '/الإدارة/دخول': '/حسابي/دخول',
  '/console/login': '/حسابي/دخول',
  '/console/دخول': '/حسابي/دخول',
  '/admin/login': '/admin',
};

type Side = 'ar' | 'internal';

/** Exact paths are checked across the whole table first, then the prefix pairs. */
function match(pathname: string, side: Side): string | null {
  const other: Side = side === 'ar' ? 'internal' : 'ar';
  for (const pair of PATHS) {
    if (!pair[side].endsWith('/') && pair[side] === pathname) return pair[other];
  }
  for (const pair of PATHS) {
    if (pair[side].endsWith('/') && pathname.startsWith(pair[side])) {
      return `${pair[other]}${pathname.slice(pair[side].length)}`;
    }
  }
  return null;
}

/** Next hands the raw (percent-encoded) path; the table is written in Arabic, so decode first. */
function decode(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export function middleware(request: NextRequest): NextResponse {
  const { search } = request.nextUrl;
  const pathname = decode(request.nextUrl.pathname);

  // ?lang= is the address of the other language of the same page (see alternatesFor in
  // lib/site.ts). It wins over the locale the URL would otherwise pin.
  const requested = request.nextUrl.searchParams.get('lang');
  const forced: 'ar' | 'en' | null = requested === 'en' || requested === 'ar' ? requested : null;

  const alias = ALIASES[pathname];
  if (alias) {
    const url = request.nextUrl.clone();
    url.pathname = alias;
    url.search = search;
    return NextResponse.redirect(url, 307);
  }

  const internal = match(pathname, 'ar');
  if (internal) {
    // Pin the locale so the shell renders lang="ar" dir="rtl" for an Arabic URL.
    const locale = forced ?? 'ar';
    request.cookies.set(LOCALE_COOKIE, locale);
    const url = request.nextUrl.clone();
    url.pathname = internal;
    url.search = search;
    const response = NextResponse.rewrite(url, { request: { headers: request.headers } });
    response.cookies.set(LOCALE_COOKIE, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    return response;
  }

  const arabic = match(pathname, 'internal');
  if (arabic) {
    const url = request.nextUrl.clone();
    url.pathname = arabic;
    return NextResponse.redirect(url, 308);
  }

  if (forced) {
    request.cookies.set(LOCALE_COOKIE, forced);
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(LOCALE_COOKIE, forced, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)'],
};
