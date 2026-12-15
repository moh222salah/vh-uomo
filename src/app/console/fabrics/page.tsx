import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import type { Fabric } from '@/lib/types';
import { getLocale } from '@/lib/i18n';
import { createFabricAction } from '../actions';
import { Notice, PageHead } from '../_ui';

export const dynamic = 'force-dynamic';

export default async function FabricsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const [fabrics, notices] = await Promise.all([
    query<Fabric>('SELECT * FROM fabrics ORDER BY name_en'),
    searchParams,
  ]);
  return (
    <div>
      <PageHead title={say('Fabrics', 'الخامات')} en={say('الخامات', 'Fabrics')} note={say('Register of approved fabrics, their specifications and care notes. Add the fabric in both languages before linking it to a product.', 'سجل الخامات المعتمدة ومواصفاتها وملاحظات العناية. أضف الخامة باللغتين قبل ربطها بمنتج.')} />
      <Notice saved={notices.saved} error={notices.error} />
      <form action={createFabricAction} className="card mt-6 space-y-4 p-5">
        <h2 className="text-lg">{say('New fabric', 'إضافة خامة جديدة')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-xs">{say('Fabric slug', 'رابط الخامة (slug)')}<input name="slug" className="field" dir="ltr" placeholder="super-120s-wool" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">{say('Mill / supplier', 'المصنع / المورد')}<input name="mill" className="field" maxLength={120} required /></label>
          <label className="grid gap-1 text-xs">{say('Fabric name in Arabic', 'اسم الخامة بالعربية')}<input name="nameAr" className="field" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">Fabric name in English<input name="nameEn" className="field" dir="ltr" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">{say('Composition', 'التركيب (Composition)')}<input name="composition" className="field" maxLength={240} placeholder="100% merino wool" required /></label>
          <label className="grid gap-1 text-xs">{say('Weight (GSM)', 'الوزن (GSM)')}<input name="weightGsm" type="number" className="field" min={80} max={600} step={1} required /></label>
          <label className="grid gap-1 text-xs">{say('Season / use', 'الموسم / الاستخدام')}<input name="season" className="field" maxLength={60} placeholder="All season" required /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-xs">{say('Fabric notes in Arabic', 'ملاحظات الخامة بالعربية')}<textarea name="noteAr" className="field min-h-24" minLength={10} maxLength={1000} required /></label>
          <label className="grid gap-1 text-xs">Fabric notes in English<textarea name="noteEn" className="field min-h-24" dir="ltr" minLength={10} maxLength={1000} required /></label>
        </div>
        <button type="submit" className="btn">{say('Save fabric', 'حفظ الخامة')}</button>
      </form>
      <div className="card mt-6 overflow-x-auto">
        <table className="table">
          <thead><tr><th>{say('Fabric', 'الخامة')}</th><th>{say('Mill', 'المصنع')}</th><th>{say('Composition', 'التركيب')}</th><th>{say('Weight', 'الوزن')}</th><th>{say('Season', 'الموسم')}</th></tr></thead>
          <tbody>
            {fabrics.map((fabric) => <tr key={fabric.slug}><td>{locale === 'ar' ? fabric.name_ar : fabric.name_en}<span className="block text-xs text-ink/45" dir={locale === 'ar' ? 'ltr' : 'rtl'}>{locale === 'ar' ? fabric.name_en : fabric.name_ar}</span></td><td>{fabric.mill}</td><td>{fabric.composition}</td><td>{fabric.weight_gsm} GSM</td><td>{fabric.season}</td></tr>)}
            {fabrics.length === 0 ? <tr><td colSpan={5}>{say('No fabrics registered.', 'لا توجد خامات مسجلة.')}</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
