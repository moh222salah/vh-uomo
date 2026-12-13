import { NextResponse, type NextRequest } from 'next/server';
import { EN_PREFIX, arabicPath, englishPath, internalFromEnglish, toArabic, toInternal } from '@/lib/routes';

/**
 * Two public address spaces, one router.
 *
 * Arabic is the maison's address: `/المجموعات` is what a visitor shares and what a
 * search engine indexes. English lives under `/en/collections`. Next's router does
 * not match non-ASCII folders, so an Arabic request is rewritten onto the internal
 * route; an English request is rewritten onto the same route with the English
 * locale pinned.
 *
 * The locale therefore follows the URL, which is what makes a canonical and an
 * hreflang pair truthful: one address, one language, no cookie involved for a
 * crawler. The cookie only carries a visitor's choice, and when the two disagree
 * the visitor's choice wins and they are moved to the matching address.
 */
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

const LOCALE_COOKIE_OPTIONS = { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' as const };

/** Next hands the raw (percent-encoded) path; the table is written in Arabic, so decode first. */
function decode(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/** Serve an internal route with one locale pinned, without changing the address bar. */
function serve(request: NextRequest, internal: string, locale: 'ar' | 'en'): NextResponse {
  request.cookies.set(LOCALE_COOKIE, locale);
  const url = request.nextUrl.clone();
  url.pathname = internal;
  const response = NextResponse.rewrite(url, { request: { headers: request.headers } });
  response.cookies.set(LOCALE_COOKIE, locale, LOCALE_COOKIE_OPTIONS);
  return response;
}

export function middleware(request: NextRequest): NextResponse {
  const { search } = request.nextUrl;
  const pathname = decode(request.nextUrl.pathname);
  const choice = request.cookies.get(LOCALE_COOKIE)?.value;

  const alias = ALIASES[pathname];
  if (alias) {
    const url = request.nextUrl.clone();
    url.pathname = alias;
    url.search = search;
    return NextResponse.redirect(url, 307);
  }

  // The English address space: /en and /en/...
  const englishInternal = internalFromEnglish(pathname);
  if (englishInternal !== null) {
    if (choice === 'ar') {
      // They asked for Arabic, so give them the Arabic address for this page.
      const url = request.nextUrl.clone();
      url.pathname = arabicPath(englishInternal);
      url.search = search;
      return NextResponse.redirect(url, 307);
    }
    return serve(request, englishInternal, 'en');
  }

  // The Arabic public address space.
  const internal = toInternal(pathname);
  if (internal) {
    if (choice === 'en') {
      const url = request.nextUrl.clone();
      url.pathname = englishPath(internal);
      url.search = search;
      return NextResponse.redirect(url, 307);
    }
    return serve(request, internal, 'ar');
  }

  // English is the default language of the bare root: a visitor with no stored choice, or an
  // English one, is sent to /en. Someone who chose Arabic keeps the Arabic home page here.
  if (pathname === '/' || pathname === '') {
    if (choice === 'ar') return serve(request, '/', 'ar');
    const url = request.nextUrl.clone();
    url.pathname = EN_PREFIX;
    url.search = search;
    return NextResponse.redirect(url, 307);
  }

  // An internal English route reached directly (an old link, a test, a bookmark).
  // The Arabic address is the one the page publishes, so send the visitor there;
  // an English visitor keeps an English address instead.
  const published = toArabic(pathname);
  if (published) {
    const url = request.nextUrl.clone();
    url.pathname = choice === 'en' ? englishPath(pathname) : published;
    url.search = search;
    return NextResponse.redirect(url, 308);
  }

  // Anything else is a page of this site that the table does not name: the console, the
  // admin area, or an address that does not exist at all. English is the site's default
  // language, so a first-time visitor gets English there too rather than a page that
  // changes language once they click something.
  if (choice === undefined) {
    request.cookies.set(LOCALE_COOKIE, 'en');
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(LOCALE_COOKIE, 'en', LOCALE_COOKIE_OPTIONS);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)'],
};
