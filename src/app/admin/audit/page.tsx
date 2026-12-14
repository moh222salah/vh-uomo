import { requireCan } from '@/lib/auth';
import { query } from '@/lib/db';
import { getLocale, t } from '@/lib/i18n';

export default async function AdminAuditPage() {
  await requireCan('audit');
  const locale = await getLocale();
  const rows = await query<{ created_at: string; actor_email: string; action: string; entity: string; entity_id: string; detail: string | null }>(
    'SELECT created_at, actor_email, action, entity, entity_id, detail FROM audit_log ORDER BY id DESC LIMIT 200',
  );

  return (
    <div>
      <h1 className="text-2xl">{t(locale, 'admin.audit')}</h1>
      <p className="mt-2 text-sm text-ink/60">Every order, stock, appointment and catalogue change is recorded here.</p>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-ink/60">No entries yet.</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-stone text-left uppercase tracking-[0.16em] text-ink/50">
              <th className="py-2">When</th>
              <th className="py-2">Actor</th>
              <th className="py-2">Action</th>
              <th className="py-2">Entity</th>
              <th className="py-2">Detail</th>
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
