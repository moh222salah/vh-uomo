import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import type { Fabric } from '@/lib/types';
import { createFabricAction } from '../actions';
import { Notice, PageHead } from '../_ui';

export const dynamic = 'force-dynamic';

export default async function FabricsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireCan('catalog');
  const [fabrics, notices] = await Promise.all([
    query<Fabric>('SELECT * FROM fabrics ORDER BY name_en'),
    searchParams,
  ]);
  return (
    <div>
      <PageHead title="الخامات" en="Fabrics" note="سجل الخامات المعتمدة ومواصفاتها وملاحظات العناية. أضف الخامة باللغتين قبل ربطها بمنتج." />
      <Notice saved={notices.saved} error={notices.error} />
      <form action={createFabricAction} className="card mt-6 space-y-4 p-5">
        <h2 className="text-lg">إضافة خامة جديدة · New fabric</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-xs">رابط الخامة (slug)<input name="slug" className="field" dir="ltr" placeholder="super-120s-wool" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">المصنع / المورد<input name="mill" className="field" maxLength={120} required /></label>
          <label className="grid gap-1 text-xs">اسم الخامة بالعربية<input name="nameAr" className="field" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">Fabric name in English<input name="nameEn" className="field" dir="ltr" maxLength={100} required /></label>
          <label className="grid gap-1 text-xs">التركيب (Composition)<input name="composition" className="field" maxLength={240} placeholder="100% merino wool" required /></label>
          <label className="grid gap-1 text-xs">الوزن (GSM)<input name="weightGsm" type="number" className="field" min={80} max={600} step={1} required /></label>
          <label className="grid gap-1 text-xs">الموسم / الاستخدام<input name="season" className="field" maxLength={60} placeholder="All season" required /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-xs">ملاحظات الخامة بالعربية<textarea name="noteAr" className="field min-h-24" minLength={10} maxLength={1000} required /></label>
          <label className="grid gap-1 text-xs">Fabric notes in English<textarea name="noteEn" className="field min-h-24" dir="ltr" minLength={10} maxLength={1000} required /></label>
        </div>
        <button type="submit" className="btn">حفظ الخامة</button>
      </form>
      <div className="card mt-6 overflow-x-auto">
        <table className="table">
          <thead><tr><th>الخامة</th><th>المصنع</th><th>التركيب</th><th>الوزن</th><th>الموسم</th></tr></thead>
          <tbody>
            {fabrics.map((fabric) => <tr key={fabric.slug}><td>{fabric.name_ar}<span className="block text-xs text-ink/45" dir="ltr">{fabric.name_en}</span></td><td>{fabric.mill}</td><td>{fabric.composition}</td><td>{fabric.weight_gsm} GSM</td><td>{fabric.season}</td></tr>)}
            {fabrics.length === 0 ? <tr><td colSpan={5}>لا توجد خامات مسجلة.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
