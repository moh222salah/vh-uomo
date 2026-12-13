import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';

process.env.SEED_DEMO = 'true';
process.env.SEED_OWNER_PASSWORD = 'CI-only-owner-password-2026!';

describe('catalogue provenance', () => {
  beforeAll(async () => {
    await getDb();
    const { ensureSeed } = await import('@/lib/seed');
    await ensureSeed();
  });

  it('labels every seeded product as demonstration data', async () => {
    const { listProducts } = await import('@/lib/catalog');
    const { catalogueStatus, PRODUCT_PROVENANCE } = await import('@/lib/provenance');

    const products = await listProducts({ limit: 60 });
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(catalogueStatus(product.slug), product.slug).toBe('demo');
      expect(PRODUCT_PROVENANCE[product.slug]?.note.ar.length).toBeGreaterThan(10);
      expect(PRODUCT_PROVENANCE[product.slug]?.note.en.length).toBeGreaterThan(10);
    }
  });

  it('records a licence and a source page for every photograph the storefront uses', async () => {
    const { listCollections, listProducts } = await import('@/lib/catalog');
    const { collectionPhoto, photos, productPhoto } = await import('@/lib/imagery');
    const { PHOTO_PROVENANCE, isGenerated } = await import('@/lib/provenance');

    const used = new Set<string>();
    for (const product of await listProducts({ limit: 60 })) used.add(productPhoto(product.slug).name);
    for (const collection of await listCollections()) used.add(collectionPhoto(collection.slug).name);

    for (const name of used) {
      if (isGenerated(name)) continue; // generated studio set: labelled as illustration, no source page
      const provenance = PHOTO_PROVENANCE[name as keyof typeof PHOTO_PROVENANCE];
      expect(provenance, name).toBeDefined();
      expect(provenance.licence).toBe('Pexels License');
      expect(provenance.sourceUrl).toMatch(/^https:\/\/www\.pexels\.com\/photo\//);
    }

    for (const name of Object.keys(photos)) {
      expect(PHOTO_PROVENANCE[name as keyof typeof PHOTO_PROVENANCE], name).toBeDefined();
    }
  });

  it('never assumes an unlisted product is real', async () => {
    const { catalogueStatus } = await import('@/lib/provenance');
    expect(catalogueStatus('a-product-nobody-added')).toBe('unreviewed');
  });
});
