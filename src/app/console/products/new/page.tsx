import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { query } from '@/lib/db';
import type { Collection, Fabric } from '@/lib/types';
import { createProductAction } from '../../actions';
import { Notice, PageHead } from '../../_ui';

export const dynamic = 'force-dynamic';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '48', '50', '52', '54', '56', '58', '60'];

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireCan('catalog');
  const [collections, fabrics, notices] = await Promise.all([
    query<Collection>('SELECT * FROM collections ORDER BY position'),
    query<Fabric>('SELECT * FROM fabrics ORDER BY name_en'),
    searchParams,
  ]);

  return (
    <div>
      <p className="text-[11px] text-ink/45"><Link href="/الإدارة/المنتجات" className="hover:text-brass">المنتجات</Link> / منتج جديد</p>
      <PageHead title="إضافة منتج" en="Create product" note="أدخل المحتوى باللغتين. سيُنشأ المنتج غير منشور حتى تراجعه وتنشره من صفحة التعديل." />
      <Notice error={notices.error} />
      <form action={createProductAction} className="mt-6 space-y-6">
        <section className="card space-y-4 p-5">
          <h2 className="text-lg">الهوية والمجموعة · Identity</h2>
          <div><label className="label" htmlFor="slug">رابط المنتج (English slug)</label><input id="slug" name="slug" className="field" dir="ltr" placeholder="midnight-navy-suit" maxLength={100} required /></div>
          <div><label className="label" htmlFor="collectionSlug">المجموعة</label><select id="collectionSlug" name="collectionSlug" className="field" defaultValue="" required><option value="" disabled>اختر مجموعة</option>{collections.map((item) => <option key={item.slug} value={item.slug}>{item.name_ar} · {item.name_en}</option>)}</select></div>
          <div><label className="label" htmlFor="fabricSlug">الخامة (اختياري)</label><select id="fabricSlug" name="fabricSlug" className="field" defaultValue=""><option value="">بدون خامة مرتبطة</option>{fabrics.map((item) => <option key={item.slug} value={item.slug}>{item.name_ar} · {item.name_en}</option>)}</select></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">الاسم بالعربية<input name="nameAr" className="field" minLength={2} maxLength={160} required /></label>
            <label className="grid gap-1 text-xs">Name in English<input name="nameEn" className="field" dir="ltr" minLength={2} maxLength={160} required /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">الوصف المختصر بالعربية<textarea name="summaryAr" className="field min-h-24" minLength={10} maxLength={1000} required /></label>
            <label className="grid gap-1 text-xs">Short description in English<textarea name="summaryEn" className="field min-h-24" dir="ltr" minLength={10} maxLength={1000} required /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">قصة المنتج بالعربية<textarea name="storyAr" className="field min-h-32" minLength={20} maxLength={5000} required /></label>
            <label className="grid gap-1 text-xs">Product story in English<textarea name="storyEn" className="field min-h-32" dir="ltr" minLength={20} maxLength={5000} required /></label>
          </div>
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-lg">السعر والمقاسات · Pricing & variants</h2>
          <label className="grid gap-1 text-xs">السعر بالجنيه المصري<input name="priceEgp" type="number" className="field max-w-xs" min={1} max={500000} step="0.01" required /></label>
          <div><p className="label">المقاسات المتاحة</p><div className="mt-2 flex flex-wrap gap-3">{SIZES.map((size) => <label key={size} className="flex items-center gap-2 border border-stone px-3 py-2 text-sm"><input type="checkbox" name="sizes" value={size} className="accent-brass" />{size}</label>)}</div></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1 text-xs">Colour name (EN)<input name="colorEn" className="field" minLength={2} maxLength={40} defaultValue="Midnight Navy" required /></label>
            <label className="grid gap-1 text-xs">اسم اللون (AR)<input name="colorAr" className="field" minLength={2} maxLength={40} defaultValue="كحلي ليلي" required /></label>
            <label className="grid gap-1 text-xs">HEX<input name="colorHex" className="field" dir="ltr" pattern="^#[0-9A-Fa-f]{6}$" defaultValue="#0A2342" required /></label>
          </div>
          <label className="grid gap-1 text-xs max-w-xs">المخزون الابتدائي لكل مقاس<input name="initialStock" type="number" className="field" min={0} max={100000} defaultValue={0} required /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="madeToMeasure" className="accent-brass" /> يُتاح للتفصيل على المقاس</label>
          <p className="text-xs leading-6 text-ink/50">سيتم إنشاء متغير مستقل لكل مقاس باللون المختار. أضف ألوانًا إضافية من إدارة المتغيرات بعد الإنشاء؛ المنتج سيظل غير منشور حتى المراجعة.</p>
        </section>
        <div className="flex flex-wrap items-center gap-4"><button type="submit" className="btn">إنشاء المنتج</button><Link href="/الإدارة/المنتجات" className="text-sm text-ink/55 hover:text-ink">إلغاء</Link></div>
      </form>
    </div>
  );
}
