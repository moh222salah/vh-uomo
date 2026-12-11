export const dynamic = 'force-dynamic';

import type { MetadataRoute } from 'next';
import { listCollections, listProducts } from '@/lib/catalog';
import { canonicalUrl } from '@/lib/seo';

/**
 * Every public page, once, at its Arabic address, with the English address
 * declared as an alternate. Listing both addresses as separate entries would
 * ask a crawler to index the same page twice, so the pair travels with one
 * entry instead. The console, the account, the cart and the checkout are not
 * here: they are private surfaces and robots.txt keeps them out.
 */
const STATIC_ROUTES: Array<{ internal: string; priority: number }> = [
  { internal: '/', priority: 1 },
  { internal: '/collections', priority: 0.9 },
  { internal: '/atelier', priority: 0.8 },
  { internal: '/prive', priority: 0.7 },
  { internal: '/provenance', priority: 0.5 },
  { internal: '/returns', priority: 0.5 },
];

function entry(
  internal: string,
  lastModified: Date,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'weekly',
): MetadataRoute.Sitemap[number] {
  return {
    url: canonicalUrl(internal, 'ar'),
    lastModified,
    changeFrequency,
    priority,
    alternates: {
      languages: {
        ar: canonicalUrl(internal, 'ar'),
        en: canonicalUrl(internal, 'en'),
      },
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const collections = await listCollections();
  const products = await listProducts({ limit: 60 });

  return [
    ...STATIC_ROUTES.map((route) => entry(route.internal, now, route.priority)),
    ...collections.map((collection) => entry(`/collections/${collection.slug}`, now, 0.6)),
    ...products.map((product) =>
      entry(`/product/${product.slug}`, new Date(product.created_at), 0.8),
    ),
  ];
}
