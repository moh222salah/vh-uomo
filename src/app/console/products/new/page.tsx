import { requireCan } from '@/lib/auth';
import Link from 'next/link';
import { query } from '@/lib/db';
import type { Collection, Fabric } from '@/lib/types';
import { getLocale } from '@/lib/i18n';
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
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const [collections, fabrics, notices] = await Promise.all([
    query<Collection>('SELECT * FROM collections ORDER BY position'),
    query<Fabric>('SELECT * FROM fabrics ORDER BY name_en'),
    searchParams,
  ]);

  return (
    <div>
      <p className="text-[11px] text-ink/45"><Link href="/الإدارة/المنتجات" className="hover:text-brass">{say('Products', 'المنتجات')}</Link> / {say('New product', 'منتج جديد')}</p>
      <PageHead title={say('Create product', 'إضافة منتج')} en={say('إضافة منتج', 'Create product')} note={say('Enter the content in both languages. The product is created unpublished until you review it and publish it from the edit page.', 'أدخل المحتوى باللغتين. سيُنشأ المنتج غير منشور حتى تراجعه وتنشره من صفحة التعديل.')} />
      <Notice error={notices.error} />
      <form action={createProductAction} className="mt-6 space-y-6">
        <section className="card space-y-4 p-5">
          <h2 className="text-lg">{say('Identity and collection', 'الهوية والمجموعة')}</h2>
          <div><label className="label" htmlFor="slug">{say('Product slug (English)', 'رابط المنتج (English slug)')}</label><input id="slug" name="slug" className="field" dir="ltr" placeholder="midnight-navy-suit" maxLength={100} required /></div>
          <div><label className="label" htmlFor="collectionSlug">{say('Collection', 'المجموعة')}</label><select id="collectionSlug" name="collectionSlug" className="field" defaultValue="" required><option value="" disabled>{say('Choose a collection', 'اختر مجموعة')}</option>{collections.map((item) => <option key={item.slug} value={item.slug}>{item.name_ar} · {item.name_en}</option>)}</select></div>
          <div><label className="label" htmlFor="fabricSlug">{say('Fabric (optional)', 'الخامة (اختياري)')}</label><select id="fabricSlug" name="fabricSlug" className="field" defaultValue=""><option value="">{say('No linked fabric', 'بدون خامة مرتبطة')}</option>{fabrics.map((item) => <option key={item.slug} value={item.slug}>{item.name_ar} · {item.name_en}</option>)}</select></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">{say('Name in Arabic', 'الاسم بالعربية')}<input name="nameAr" className="field" minLength={2} maxLength={160} required /></label>
            <label className="grid gap-1 text-xs">Name in English<input name="nameEn" className="field" dir="ltr" minLength={2} maxLength={160} required /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">{say('Short description in Arabic', 'الوصف المختصر بالعربية')}<textarea name="summaryAr" className="field min-h-24" minLength={10} maxLength={1000} required /></label>
            <label className="grid gap-1 text-xs">Short description in English<textarea name="summaryEn" className="field min-h-24" dir="ltr" minLength={10} maxLength={1000} required /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">{say('Product story in Arabic', 'قصة المنتج بالعربية')}<textarea name="storyAr" className="field min-h-32" minLength={20} maxLength={5000} required /></label>
            <label className="grid gap-1 text-xs">Product story in English<textarea name="storyEn" className="field min-h-32" dir="ltr" minLength={20} maxLength={5000} required /></label>
          </div>
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-lg">{say('Pricing and variants', 'السعر والمقاسات')}</h2>
          <label className="grid gap-1 text-xs">{say('Price in Egyptian pounds', 'السعر بالجنيه المصري')}<input name="priceEgp" type="number" className="field max-w-xs" min={1} max={500000} step="0.01" required /></label>
          <div><p className="label">{say('Available sizes', 'المقاسات المتاحة')}</p><div className="mt-2 flex flex-wrap gap-3">{SIZES.map((size) => <label key={size} className="flex items-center gap-2 border border-stone px-3 py-2 text-sm"><input type="checkbox" name="sizes" value={size} className="accent-brass" />{size}</label>)}</div></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1 text-xs">Colour name (EN)<input name="colorEn" className="field" minLength={2} maxLength={40} defaultValue="Midnight Navy" required /></label>
            <label className="grid gap-1 text-xs">{say('Colour name (AR)', 'اسم اللون (AR)')}<input name="colorAr" className="field" minLength={2} maxLength={40} defaultValue="كحلي ليلي" required /></label>
            <label className="grid gap-1 text-xs">HEX<input name="colorHex" className="field" dir="ltr" pattern="^#[0-9A-Fa-f]{6}$" defaultValue="#0A2342" required /></label>
          </div>
          <label className="grid gap-1 text-xs max-w-xs">{say('Initial stock per size', 'المخزون الابتدائي لكل مقاس')}<input name="initialStock" type="number" className="field" min={0} max={100000} defaultValue={0} required /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="madeToMeasure" className="accent-brass" /> {say('Available made to measure', 'يُتاح للتفصيل على المقاس')}</label>
          <p className="text-xs leading-6 text-ink/50">{say('A separate variant is created for each size in the chosen colour. Add further colours from variant management after creation; the product stays unpublished until reviewed.', 'سيتم إنشاء متغير مستقل لكل مقاس باللون المختار. أضف ألوانًا إضافية من إدارة المتغيرات بعد الإنشاء؛ المنتج سيظل غير منشور حتى المراجعة.')}</p>
        </section>
        <div className="flex flex-wrap items-center gap-4"><button type="submit" className="btn">{say('Create product', 'إنشاء المنتج')}</button><Link href="/الإدارة/المنتجات" className="text-sm text-ink/55 hover:text-ink">{say('Cancel', 'إلغاء')}</Link></div>
      </form>
    </div>
  );
}
