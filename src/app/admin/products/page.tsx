import { requireCan } from '@/lib/auth';
import { adminToggleProductAction, adminUpdateStockAction } from '@/app/actions';
import { listAllProductsForAdmin, lowStock } from '@/lib/catalog';
import { query } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminProductsPage() {
  await requireCan('catalog');
  const locale = await getLocale();
  const products = await listAllProductsForAdmin();
  const stock = await lowStock(2);
  const variants = await query<{ id: number; sku: string; size: string; color_en: string; stock: number; product: string }>(
    `SELECT v.id, v.sku, v.size, v.color_en, v.stock, p.name_en AS product
       FROM variants v JOIN products p ON p.id = v.product_id
      WHERE v.stock <= 2 AND p.made_to_measure = 0
      ORDER BY v.stock ASC, p.name_en LIMIT 40`,
  );

  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.products')}</h1>
      <p className="mt-2 text-sm text-ink/60">
        Publishing toggles the storefront listing. Stock edits write an audit entry.
      </p>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-stone text-left text-[11px] uppercase tracking-[0.16em] text-ink/50">
            <th className="py-2">Product</th>
            <th className="py-2">Collection</th>
            <th className="py-2">Price</th>
            <th className="py-2">Units</th>
            <th className="py-2">State</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-stone/60">
              <td className="py-3">{product.name_en}</td>
              <td className="py-3 text-ink/60">{product.collection_slug}</td>
              <td className="py-3">{formatMoney(product.price_cents, locale)}</td>
              <td className="py-3">{product.stock}</td>
              <td className="py-3">{product.active ? 'Live' : 'Archived'}</td>
              <td className="py-3 text-end">
                <form action={adminToggleProductAction}>
                  <input type="hidden" name="slug" value={product.slug} />
                  <button type="submit" className="text-[10px] uppercase tracking-[0.16em] text-brass hover:text-ink">
                    {product.active ? 'Archive' : 'Publish'}
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-12 text-lg">Stock at or below 2 units</h2>
      {stock.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">Every variant is above the low-stock threshold.</p>
      ) : (
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone text-left text-[11px] uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">SKU</th>
              <th className="py-2">Product</th>
              <th className="py-2">Variant</th>
              <th className="py-2">Stock</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => (
              <tr key={variant.id} className="border-b border-stone/60">
                <td className="py-2 font-mono text-[11px]">{variant.sku}</td>
                <td className="py-2">{variant.product}</td>
                <td className="py-2 text-ink/60">{variant.color_en} · {variant.size}</td>
                <td className="py-2">{variant.stock}</td>
                <td className="py-2">
                  <form action={adminUpdateStockAction} className="flex items-center justify-end gap-2">
                    <input type="hidden" name="variantId" value={variant.id} />
                    <input type="number" name="stock" min={0} defaultValue={variant.stock} className="field w-20" />
                    <button type="submit" className="text-[10px] uppercase tracking-[0.16em] text-brass hover:text-ink">
                      {t(locale, 'common.save')}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
