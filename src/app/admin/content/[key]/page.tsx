import Link from 'next/link';
import { notFound } from 'next/navigation';
import { restoreAction, saveDraftAction, workflowAction } from '../actions';
import { permissionsOf } from '@/lib/permissions';
import { requireCan } from '@/lib/auth';
import { editableKey, openRevision, revisionsFor } from '@/lib/content';
import { getLocale } from '@/lib/i18n';
import { t } from '@/lib/strings';

export default async function ContentEditor({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireCan('content');
  const key = decodeURIComponent((await params).key);
  const entry = editableKey(key);
  if (!entry) notFound();
  const notice = await searchParams;
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const [open, history] = await Promise.all([openRevision(key), revisionsFor(key)]);
  const published = history.find((row) => row.status === 'published');
  const canPublish = permissionsOf(staff).includes('publish');
  const valueEn = open?.value_en ?? published?.value_en ?? (entry.label ? '' : t('en', key));
  const valueAr = open?.value_ar ?? published?.value_ar ?? (entry.label ? '' : t('ar', key));
  const labels: Record<string, string> = {
    draft: say('Draft', 'مسودة'), review: say('In review', 'قيد المراجعة'), approved: say('Approved', 'معتمد'),
    published: say('Published', 'منشور'), superseded: say('Replaced', 'سابق'),
  };
  const errors: Record<string, string> = {
    invalid: say('Both languages are required and must fit the length limit.', 'النصان مطلوبان ويجب ألا يتجاوزا الحد الأقصى.'),
    conflict: say('That step is no longer available; the revision changed. Reload and try again.', 'هذه الخطوة لم تعد متاحة لأن المراجعة تغيّرت. أعد التحميل.'),
  };
  const step = (name: string, text: string, ghost = false) => (
    <form action={workflowAction}><input type="hidden" name="key" value={key} /><button name="step" value={name} className={ghost ? 'btn btn-ghost' : 'btn'}>{text}</button></form>
  );

  return (
    <div>
      <Link href="/admin/content" className="text-xs uppercase tracking-[0.2em] text-brass">← {say('All content', 'كل المحتوى')}</Link>
      <h1 className="mt-2 text-3xl"><bdi>{entry.group} · {key}</bdi></h1>
      {entry.label ? <p className="mt-2 max-w-prose text-sm text-ink/70">{entry.label[locale]}</p> : null}
      {notice.error ? <p role="alert" className="mt-3 text-sm text-clay">{errors[notice.error] ?? notice.error}</p> : notice.saved ? <p role="status" className="mt-3 text-sm text-jade">{say('Saved.', 'تم الحفظ.')}</p> : null}
      <p className="mt-3 text-sm text-ink/60">{open ? <>{say('Working copy', 'النسخة الحالية')}: <strong>{labels[open.status]}</strong></> : say('No open revision. Saving starts a new draft.', 'لا توجد مراجعة مفتوحة. الحفظ يبدأ مسودة جديدة.')}</p>

      <form action={saveDraftAction} className="portal-card mt-6 grid gap-4 md:grid-cols-2">
        <input type="hidden" name="key" value={key} />
        <label className="grid gap-1 text-sm">English
          <textarea name="valueEn" required maxLength={entry.max} rows={4} defaultValue={valueEn} className="field" dir="ltr" lang="en" />
        </label>
        <label className="grid gap-1 text-sm">العربية
          <textarea name="valueAr" required maxLength={entry.max} rows={4} defaultValue={valueAr} className="field" dir="rtl" lang="ar" />
        </label>
        <p className="text-xs text-ink/45 md:col-span-2">{say(`Up to ${entry.max} characters each.`, `حتى ${entry.max} حرفًا لكل لغة.`)}</p>
        <button className="btn md:col-span-2">{say('Save draft', 'حفظ المسودة')}</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-3">
        {open?.status === 'draft' ? step('submit', say('Send for review', 'إرسال للمراجعة')) : null}
        {canPublish && open?.status === 'review' ? <>{step('approve', say('Approve', 'اعتماد'))}{step('reject', say('Return to draft', 'إرجاع كمسودة'), true)}</> : null}
        {canPublish && open?.status === 'approved' ? <>{step('publish', say('Publish to the site', 'نشر على الموقع'))}{step('reject', say('Return to draft', 'إرجاع كمسودة'), true)}</> : null}
        {canPublish && entry.label && published ? step('unpublish', say('Remove from the site', 'إزالة من الموقع'), true) : null}
      </div>

      <section className="mt-10">
        <h2 className="text-lg">{say('Revision history', 'سجل الإصدارات')}</h2>
        <ul className="mt-3 grid gap-3">
          {history.map((row) => (
            <li key={row.id} className="portal-card flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                <span className="text-brass">{labels[row.status]}</span> · <bdi>{row.author_email}</bdi> · {row.updated_at.slice(0, 16).replace('T', ' ')}
                <span className="block text-ink/60" dir={locale === 'ar' ? 'rtl' : 'ltr'}>{row[locale === 'ar' ? 'value_ar' : 'value_en']}</span>
              </span>
              {row.status === 'published' || row.status === 'superseded' ? (
                <form action={restoreAction}><input type="hidden" name="key" value={key} /><input type="hidden" name="revision" value={row.id} /><button className="btn btn-ghost">{say('Restore as draft', 'استعادة كمسودة')}</button></form>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
