import { cache } from 'react';
import { query, queryOne } from './db';
import { ensureSeed } from './seed';
import type { Collection, Fabric, Product, Variant } from './types';

export async function listCollections(): Promise<Collection[]> {
  await ensureSeed();
  return await query<Collection>('SELECT * FROM collections ORDER BY position, slug');
}

export async function getCollection(slug: string): Promise<Collection | null> {
  await ensureSeed();
  return await queryOne<Collection>('SELECT * FROM collections WHERE slug = ?', [slug]);
}

export interface ProductListOptions {
  collection?: string;
  featured?: boolean;
  limit?: number;
}

export async function listProducts(options: ProductListOptions = {}): Promise<Product[]> {
  await ensureSeed();
  const where: string[] = ['p.active = 1'];
  const params: unknown[] = [];
  if (options.collection) {
    where.push('p.collection_slug = ?');
    params.push(options.collection);
  }
  if (options.featured) where.push('p.featured = 1');
  const limit = options.limit ? ` LIMIT ${Math.max(1, Math.min(60, options.limit))}` : '';
  return await query<Product>(
    `SELECT p.*,
            (SELECT v.color_hex FROM variants v WHERE v.product_id = p.id ORDER BY v.id LIMIT 1) AS accent
       FROM products p
      WHERE ${where.join(' AND ')}
      ORDER BY p.featured DESC, p.id ASC${limit}`,
    params,
  );
}

/** Every variant that can be bought now, read once per request for the product cards. */
export const listStockedVariants = cache(async (): Promise<Variant[]> => {
  await ensureSeed();
  return await query<Variant>('SELECT * FROM variants WHERE stock > 0 ORDER BY product_id, color_en, id');
});

export interface ProductDetail {
  product: Product;
  variants: Variant[];
  fabric: Fabric | null;
  collection: Collection | null;
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  await ensureSeed();
  const product = await queryOne<Product>('SELECT * FROM products WHERE slug = ? AND active = 1', [slug]);
  if (!product) return null;
  const variants = await query<Variant>('SELECT * FROM variants WHERE product_id = ? ORDER BY size, color_en', [product.id]);
  const fabric = product.fabric_slug
    ? await queryOne<Fabric>('SELECT * FROM fabrics WHERE slug = ?', [product.fabric_slug])
    : null;
  const collection = await queryOne<Collection>('SELECT * FROM collections WHERE slug = ?', [product.collection_slug]);
  return { product, variants, fabric, collection };
}

export async function listAllProductsForAdmin(): Promise<(Product & { stock: number })[]> {
  await ensureSeed();
  return await query<Product & { stock: number }>(
    `SELECT p.*, COALESCE(SUM(v.stock), 0) AS stock
       FROM products p LEFT JOIN variants v ON v.product_id = p.id
      GROUP BY p.id ORDER BY p.id`,
  );
}

export async function lowStock(threshold = 2): Promise<{ sku: string; name_en: string; size: string; color_en: string; stock: number }[]> {
  await ensureSeed();
  return await query(
    `SELECT v.sku, p.name_en, v.size, v.color_en, v.stock
       FROM variants v JOIN products p ON p.id = v.product_id
      WHERE v.stock <= ? AND p.made_to_measure = 0
      ORDER BY v.stock ASC, p.name_en ASC LIMIT 40`,
    [threshold],
  );
}

export async function catalogueStats(): Promise<{ products: number; variants: number; units: number; mtm: number }> {
  await ensureSeed();
  const row = await queryOne<{ products: number; variants: number; units: number; mtm: number }>(
    `SELECT (SELECT COUNT(*) FROM products) AS products,
            (SELECT COUNT(*) FROM variants) AS variants,
            (SELECT COALESCE(SUM(stock), 0) FROM variants) AS units,
            (SELECT COUNT(*) FROM products WHERE made_to_measure = 1) AS mtm`,
  );
  return row ?? { products: 0, variants: 0, units: 0, mtm: 0 };
}

export async function listFabrics(): Promise<Fabric[]> {
  await ensureSeed();
  return await query<Fabric>('SELECT * FROM fabrics ORDER BY slug');
}
