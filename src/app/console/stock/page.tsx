import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { query } from '@/lib/db';
import { saveStockSheetAction } from '../actions';
import { Notice, PageHead, count } from '../_ui';

export const dynamic = 'force-dynamic';

interface Row {
  id: number;
  sku: string;
  size: string;
  color_ar: string;
  stock: number;
  product_id: number;
  name_ar: string;
  made_to_measure: number;
}

export default async function StockPage({
  searchParams,
}: {
  searchParams: Promise<{ low?: string; saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const params = await searchParams;
  const lowOnly = params.low === '1';

  const rows = await query<Row>(
    `SELECT v.id, v.sku, v.size, v.color_ar, v.stock, p.id AS product_id, p.name_ar, p.made_to_measure
       FROM variants v JOIN products p ON p.id = v.product_id
      ${lowOnly ? 'WHERE v.stock <= 2' : ''}
      ORDER BY v.stock ASC, p.name_ar ASC, v.size ASC
      LIMIT 300`,
  );
  const units = rows.reduce((sum, row) => sum + row.stock, 0);
  const soldOut = rows.filter((row) => row.stock === 0).length;

  return (
    <div>
      <PageHead
        title="المخزون"
        en="Stock"
        note="كل صف هو مقاس ولون واحد. الحفظ يكتب الصفوف التي تغيّر رقمها فقط، ويسجّل كل تغيير في سجل التدقيق باسمك."
      >
        <Link href={lowOnly ? '/الإدارة/المخزون' : '/الإدارة/المخزون?low=1'} className="btn-ghost btn">
          {lowOnly ? 'كل الصفوف' : 'الناقص فقط (٢ أو أقل)'}
        </Link>
      </PageHead>
      <Notice saved={params.saved} error={params.error} />

      <p className="mt-4 text-[11px] text-ink/50">
        {count(rows.length)} صفًا · {count(units)} وحدة · {count(soldOut)} نافد
      </p>

      <form action={saveStockSheetAction} className="mt-4">
        <input type="hidden" name="returnTo" value={lowOnly ? '/الإدارة/المخزون?low=1' : '/الإدارة/المخزون'} />
        <ul className="divide-y divide-stone border-y border-stone">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm">
                  <Link href={`/الإدارة/المنتجات/${row.product_id}`} className="hover:text-brass">
                    {row.name_ar}
                  </Link>
                  {row.made_to_measure ? (
                    <span className="ms-2 border border-stone px-1 text-[9px] text-ink/45">على المقاس</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[11px] text-ink/50">
                  {row.size}
                  <span className="mx-1.5 text-ink/25">·</span>
                  {row.color_ar}
                </p>
                <p className="font-mono text-[10px] text-ink/30" dir="ltr">{row.sku}</p>
              </div>
              <input
                type="number"
                name={`stock:${row.id}`}
                min={0}
                step={1}
                defaultValue={row.stock}
                className={`field w-[74px] shrink-0 text-center ${row.stock <= 2 ? 'border-clay/60' : ''}`}
                aria-label={`الكمية لمقاس ${row.size} لون ${row.color_ar} من ${row.name_ar}`}
              />
            </li>
          ))}
        </ul>
        <button type="submit" className="btn mt-5">حفظ كل التغييرات</button>
      </form>
    </div>
  );
}
