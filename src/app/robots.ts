import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

/** Read at request time, so the sitemap line never bakes in a build-time address. */
export const dynamic = 'force-dynamic';

/**
 * Keep crawlers out of the private surfaces. Both address spaces are listed: the
 * Arabic paths are the public addresses for the console, the account, the cart and
 * the checkout, and the English ones live under `/en`, so leaving them out would
 * let the console be crawled in English while it is blocked in Arabic.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/console',
          '/account',
          '/checkout',
          '/cart',
          '/الإدارة',
          '/حسابي',
          '/الدفع',
          '/السلة',
          '/en/admin',
          '/en/console',
          '/en/account',
          '/en/checkout',
          '/en/cart',
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
