import { NextResponse } from 'next/server';
import { listCollections, listProducts } from '@/lib/catalog';

import { productPhoto } from '@/lib/imagery';
import { catalogueStatus, isGenerated, PHOTO_PROVENANCE, photoProvenance, PROVENANCE_STATEMENT, PRODUCT_PROVENANCE } from '@/lib/provenance';

/**
 * The catalogue's provenance as data, so any surface can label a piece without
 * copying the labels into its own copy: the storefront, the admin console, an
 * import script or a future print catalogue.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const [products, collections] = await Promise.all([listProducts({ limit: 60 }), listCollections()]);
  const collectionSlugs = new Set(collections.map((collection) => collection.slug));

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    statement: PROVENANCE_STATEMENT,
    catalogue: {
      pieces: products.length,
      demo: products.filter((product) => catalogueStatus(product.slug) === 'demo').length,
      unreviewed: products.filter((product) => catalogueStatus(product.slug) === 'unreviewed').length,
    },
    products: products.map((product) => {
      const photo = productPhoto(product.slug);
      return {
        slug: product.slug,
        nameEn: product.name_en,
        nameAr: product.name_ar,
        collection: collectionSlugs.has(product.collection_slug) ? product.collection_slug : null,
        priceCents: product.price_cents,
        madeToMeasure: product.made_to_measure === 1,
        status: catalogueStatus(product.slug),
        note: PRODUCT_PROVENANCE[product.slug]?.note ?? null,
        photo: {
          name: photo.name,
          status: isGenerated(photo.name) ? ('generated' as const) : ('stock' as const),
          licence: photoProvenance(photo.name).licence,
          licenceUrl: photoProvenance(photo.name).licenceUrl,
          sourceUrl: photoProvenance(photo.name).sourceUrl,
        },
      };
    }),
    photos: Object.entries(PHOTO_PROVENANCE).map(([name, provenance]) => ({ name, status: 'stock' as const, ...provenance })),
  });
}
