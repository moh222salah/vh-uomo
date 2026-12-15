import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminAuditPage() {
  await requireCan('audit');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const rows = await query<{ created_at: string; actor_email: string; action: string; entity: string; entity_id: string; detail: string | null }>(
    'SELECT created_at, actor_email, action, entity, entity_id, detail FROM audit_log ORDER BY id DESC LIMIT 200',
  );

  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.audit')}</h1>
      <p className="mt-2 text-sm text-ink/60">{say('Every order, stock, appointment and catalogue change is recorded here.', 'يُسجَّل هنا كل تغيير في الطلبات والمخزون والمواعيد والكتالوج.')}</p>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">{say('No entries yet.', 'لا توجد سجلات بعد.')}</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-stone text-start uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">{say('When', 'الوقت')}</th>
              <th className="py-2">{say('Actor', 'المنفّذ')}</th>
              <th className="py-2">{say('Action', 'الإجراء')}</th>
              <th className="py-2">{say('Entity', 'العنصر')}</th>
              <th className="py-2">{say('Detail', 'التفاصيل')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.created_at}-${index}`} className="border-b border-stone/60">
                <td className="py-2">{row.created_at.slice(0, 16)}</td>
                <td className="py-2">{row.actor_email}</td>
                <td className="py-2">{row.action}</td>
                <td className="py-2">{row.entity} {row.entity_id}</td>
                <td className="py-2 text-ink/60">{row.detail ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
