import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

/** Read at request time, so the sitemap line never bakes in a build-time address. */
export const dynamic = 'force-dynamic';

/**
 * Keep crawlers out of the private surfaces. The Arabic paths are the public addresses for
 * the console, the account, the cart and the checkout, so they have to be listed alongside
 * the internal English ones or the console stays crawlable.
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
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
