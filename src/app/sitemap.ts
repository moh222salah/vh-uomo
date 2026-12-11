export const dynamic = 'force-dynamic';

import type { MetadataRoute } from 'next';
import { listCollections, listProducts } from '@/lib/catalog';
import { siteUrl } from '@/lib/site';

/** Arabic paths are the public addresses, so they are what a search engine should be given. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const url = (path: string) => encodeURI(`${base}${path}`);

  const staticRoutes = ['', '/المجموعات', '/الأتيليه', '/بريفيه'].map((path) => ({
    url: url(path),
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));

  const collections = (await listCollections()).map((collection) => ({
    url: url(`/المجموعات/${collection.slug}`),
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  const products = (await listProducts({ limit: 60 })).map((product) => ({
    url: url(`/المنتج/${product.slug}`),
    lastModified: new Date(product.created_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...collections, ...products];
}
