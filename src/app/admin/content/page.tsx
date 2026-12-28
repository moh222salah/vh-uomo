import Link from 'next/link';
import { requireCan } from '@/lib/auth';
import { ALL_KEYS, publishedContent, statusByKey } from '@/lib/content';
import { getLocale } from '@/lib/i18n';
import { t } from '@/lib/strings';

export default async function ContentIndex() {
  await requireCan('content');
  const locale = await getLocale();
  const say = (en: string, ar: string) => (locale === 'ar' ? ar : en);
  const [status, published] = await Promise.all([statusByKey(), publishedContent()]);
  const state: Record<string, string> = {
    draft: say('Draft', 'مسودة'), review: say('In review', 'قيد المراجعة'), approved: say('Approved', 'معتمد'),
  };

  return (
    <div>
      <h1 className="text-3xl">{say('Site content', 'محتوى الموقع')}</h1>
      <p className="mt-2 max-w-prose text-sm text-ink/60">
        {say('Edit the storefront copy in both languages. Changes go draft, review, approved, then published; the live site only changes on publish.',
          'عدّل نصوص الموقع باللغتين. التعديل يمر بمسودة ثم مراجعة ثم اعتماد ثم نشر، والموقع المباشر لا يتغير إلا عند النشر.')}
      </p>
      <ul className="mt-6 grid gap-3">
        {ALL_KEYS.map((entry) => {
          const s = status[entry.key];
          return (
            <li key={entry.key} className="portal-card flex flex-wrap items-center justify-between gap-3">
              <span>
                <span className="block text-xs uppercase tracking-[0.2em] text-ink/45">{entry.group}</span>
                <span className="block">{published[entry.key]?.[locale] ?? (entry.label ? entry.label[locale] : t(locale, entry.key))}</span>
              </span>
              <span className="flex items-center gap-3 text-xs">
                {s?.published ? <span className="text-jade">{say('Published override', 'نص منشور معدّل')}</span> : <span className="text-ink/45">{entry.label ? say('Hidden until published', 'مخفي لحين النشر') : say('Built-in text', 'النص الأصلي')}</span>}
                {s?.open ? <span className="text-brass">{state[s.open]}</span> : null}
                <Link href={`/admin/content/${encodeURIComponent(entry.key)}`} className="btn btn-ghost">{say('Edit', 'تعديل')}</Link>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
