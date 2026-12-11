/**
 * The public address of the store, used for canonical URLs, the sitemap and social previews.
 *
 * SITE_URL wins when it is set. On Vercel, VERCEL_PROJECT_PRODUCTION_URL is the production
 * domain the project actually serves from, so a deploy without SITE_URL still publishes its
 * own real address instead of localhost. The localhost fallback is only for local dev.
 */
export function siteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, '')}`;
  return 'http://localhost:3000';
}

/**
 * Canonical and hreflang alternates for a public path.
 *
 * Arabic is the default rendering of every public path, so the bare path is the Arabic
 * document. English is the same path with ?lang=en, which the middleware honours by pinning
 * the locale for that request (and for the visitor's next one). Path-prefixed locales
 * (/ar/..., /en/...) would be a routing rewrite and are recorded as deferred in DECISIONS.md.
 */
export function alternatesFor(path: string): { canonical: string; languages: Record<string, string> } {
  const base = siteUrl();
  const clean = path === '/' ? '' : path;
  return {
    canonical: encodeURI(`${base}${clean}`),
    languages: {
      ar: encodeURI(`${base}${clean}`),
      en: encodeURI(`${base}${clean}?lang=en`),
    },
  };
}
