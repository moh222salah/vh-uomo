import { describe, expect, it } from 'vitest';
import { toArabic, toInternal } from '@/lib/routes';

describe('Arabic staff console routes', () => {
  it('maps the fabrics register to its internal console route', () => {
    expect(toInternal('/الإدارة/الخامات')).toBe('/console/fabrics');
    expect(toArabic('/console/fabrics')).toBe('/الإدارة/الخامات');
  });

  it('keeps product detail paths under the product route prefix', () => {
    expect(toInternal('/الإدارة/المنتجات/42')).toBe('/console/products/42');
    expect(toArabic('/console/products/42')).toBe('/الإدارة/المنتجات/42');
  });
});
