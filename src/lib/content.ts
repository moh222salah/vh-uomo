import { query, queryOne, run, transaction, audit } from './db';
import { t } from './strings';
import type { Locale } from './types';

/**
 * Site copy the owner can change without a deploy. Only keys listed here can be edited, so a
 * request can never write arbitrary keys; every key falls back to the built-in text in strings.ts
 * until a revision is published.
 */
export const EDITABLE_KEYS = [
  { key: 'home.hero.eyebrow', group: 'Homepage', max: 80 },
  { key: 'home.hero.title', group: 'Homepage', max: 160 },
  { key: 'home.hero.body', group: 'Homepage', max: 400 },
  { key: 'home.hero.cta', group: 'Homepage', max: 40 },
  { key: 'home.hero.secondary', group: 'Homepage', max: 40 },
  { key: 'home.collections.title', group: 'Homepage', max: 80 },
  { key: 'home.atelier.body', group: 'Atelier', max: 400 },
  { key: 'home.prive.body', group: 'VH Prive', max: 400 },
  { key: 'seo.home.title', group: 'SEO', max: 70 },
  { key: 'seo.home.description', group: 'SEO', max: 200 },
  { key: 'seo.collections.title', group: 'SEO', max: 70 },
  { key: 'seo.collections.description', group: 'SEO', max: 200 },
  { key: 'seo.atelier.title', group: 'SEO', max: 70 },
  { key: 'seo.atelier.description', group: 'SEO', max: 200 },
  { key: 'seo.prive.title', group: 'SEO', max: 70 },
  { key: 'seo.prive.description', group: 'SEO', max: 200 },
  { key: 'home.atelier.title', group: 'Atelier', max: 80 },
  { key: 'home.prive.title', group: 'VH Prive', max: 80 },
  { key: 'home.rail.caption', group: 'Homepage', max: 120 },
  { key: 'home.occasions.eyebrow', group: 'Occasions', max: 60 },
  { key: 'home.occasions.title', group: 'Occasions', max: 120 },
  { key: 'occ.blacktie.name', group: 'Occasions', max: 60 },
  { key: 'occ.blacktie.body', group: 'Occasions', max: 240 },
  { key: 'occ.wedding.name', group: 'Occasions', max: 60 },
  { key: 'occ.wedding.body', group: 'Occasions', max: 240 },
  { key: 'occ.boardroom.name', group: 'Occasions', max: 60 },
  { key: 'occ.boardroom.body', group: 'Occasions', max: 240 },
  { key: 'occ.evening.name', group: 'Occasions', max: 60 },
  { key: 'occ.evening.body', group: 'Occasions', max: 240 },
] as const;

/** Home sections that stay hidden until the maison publishes their words. There is no built-in text. */
export const OPTIONAL_KEYS = [
  { key: 'groom.title', group: 'Groom package', max: 80, label: { en: 'Package name', ar: 'اسم الباقة' } },
  { key: 'groom.body', group: 'Groom package', max: 600, label: { en: 'What is included, one item per line', ar: 'محتوى الباقة، كل عنصر في سطر' } },
  { key: 'groom.price', group: 'Groom package', max: 80, label: { en: 'Price', ar: 'السعر' } },
  { key: 'groom.leadtime', group: 'Groom package', max: 80, label: { en: 'Time needed', ar: 'مدة التنفيذ' } },
  { key: 'home.fabrics.title', group: 'Fabrics', max: 80, label: { en: 'Section heading. Publish only once every fabric and mill name in the system is confirmed genuine', ar: 'عنوان القسم. انشره فقط بعد التأكد من أن كل الأقمشة وأسماء المصانع في النظام حقيقية' } },
  { key: 'review.1.quote', group: 'Reviews', max: 400, label: { en: "Review 1: the client's own words, published with their consent", ar: 'رأي 1: كلام العميل نفسه، بموافقته على النشر' } },
  { key: 'review.1.name', group: 'Reviews', max: 60, label: { en: 'Review 1: name as the client agreed to show it', ar: 'رأي 1: الاسم كما وافق العميل على ظهوره' } },
  { key: 'review.2.quote', group: 'Reviews', max: 400, label: { en: "Review 2: the client's own words, published with their consent", ar: 'رأي 2: كلام العميل نفسه، بموافقته على النشر' } },
  { key: 'review.2.name', group: 'Reviews', max: 60, label: { en: 'Review 2: name as the client agreed to show it', ar: 'رأي 2: الاسم كما وافق العميل على ظهوره' } },
  { key: 'review.3.quote', group: 'Reviews', max: 400, label: { en: "Review 3: the client's own words, published with their consent", ar: 'رأي 3: كلام العميل نفسه، بموافقته على النشر' } },
  { key: 'review.3.name', group: 'Reviews', max: 60, label: { en: 'Review 3: name as the client agreed to show it', ar: 'رأي 3: الاسم كما وافق العميل على ظهوره' } },
  { key: 'visit.address', group: 'Visit', max: 200, label: { en: 'Atelier address', ar: 'عنوان الأتيليه' } },
  { key: 'visit.map', group: 'Visit', max: 300, label: { en: 'Google Maps link (same link in both fields)', ar: 'رابط خرائط جوجل (نفس الرابط في الخانتين)' } },
  { key: 'visit.hours', group: 'Visit', max: 160, label: { en: 'Opening hours', ar: 'مواعيد العمل' } },
  { key: 'faq.1.q', group: 'FAQ', max: 160, label: { en: 'Extra question 1', ar: 'سؤال إضافي 1' } },
  { key: 'faq.1.a', group: 'FAQ', max: 600, label: { en: 'Answer 1', ar: 'إجابة 1' } },
  { key: 'faq.2.q', group: 'FAQ', max: 160, label: { en: 'Extra question 2', ar: 'سؤال إضافي 2' } },
  { key: 'faq.2.a', group: 'FAQ', max: 600, label: { en: 'Answer 2', ar: 'إجابة 2' } },
  { key: 'faq.3.q', group: 'FAQ', max: 160, label: { en: 'Extra question 3', ar: 'سؤال إضافي 3' } },
  { key: 'faq.3.a', group: 'FAQ', max: 600, label: { en: 'Answer 3', ar: 'إجابة 3' } },
] as const;

export type ContentKey = (typeof EDITABLE_KEYS)[number]['key'] | (typeof OPTIONAL_KEYS)[number]['key'];
export type RevisionStatus = 'draft' | 'review' | 'approved' | 'published' | 'superseded';

export type Revision = {
  id: number; key: string; value_en: string; value_ar: string; status: RevisionStatus;
  author_email: string; reviewer_email: string | null; created_at: string; updated_at: string;
};

export type ContentEntry = { key: ContentKey; group: string; max: number; label?: { en: string; ar: string } };

export const ALL_KEYS: readonly ContentEntry[] = [...EDITABLE_KEYS, ...OPTIONAL_KEYS];

export function editableKey(key: string): ContentEntry | undefined {
  return ALL_KEYS.find((entry) => entry.key === key);
}

const MAP_LINK = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.com\/maps|maps\.google\.com)([/?]|$)/;

/** Takes an optional section's words off the site, for example when a client withdraws consent. */
export async function unpublish(actor: string, key: string): Promise<Outcome> {
  if (!OPTIONAL_KEYS.some((entry) => entry.key === key)) return 'invalid';
  const moved = await queryOne("UPDATE content_revisions SET status = 'superseded', updated_at = now() WHERE key = ? AND status = 'published' RETURNING id", [key]);
  if (!moved) return 'conflict';
  await audit(actor, 'content.unpublish', 'content', key);
  return 'ok';
}

/** Trim, drop control characters, collapse nothing else: React escapes the text on render. */
export function cleanCopy(value: unknown, max: number): string {
  return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);
}

/** Published copy per key. A read failure returns nothing, so the storefront falls back to built-in text. */
export async function publishedContent(): Promise<Record<string, { en: string; ar: string }>> {
  try {
    const rows = await query<Revision>("SELECT key, value_en, value_ar FROM content_revisions WHERE status = 'published'");
    return Object.fromEntries(rows.map((row) => [row.key, { en: row.value_en, ar: row.value_ar }]));
  } catch {
    return {};
  }
}

/** Translator that prefers published copy and falls back to the built-in string. */
export async function contentText(locale: Locale): Promise<(key: string) => string> {
  const published = await publishedContent();
  return (key) => published[key]?.[locale] || t(locale, key);
}

export async function revisionsFor(key: string): Promise<Revision[]> {
  return await query<Revision>('SELECT * FROM content_revisions WHERE key = ? ORDER BY id DESC LIMIT 30', [key]);
}

export async function openRevision(key: string): Promise<Revision | null> {
  return await queryOne<Revision>("SELECT * FROM content_revisions WHERE key = ? AND status IN ('draft','review','approved')", [key]);
}

export async function statusByKey(): Promise<Record<string, { open?: RevisionStatus; published: boolean }>> {
  const rows = await query<{ key: string; status: RevisionStatus }>(
    "SELECT key, status FROM content_revisions WHERE status IN ('draft','review','approved','published')");
  const out: Record<string, { open?: RevisionStatus; published: boolean }> = {};
  for (const row of rows) {
    const entry = (out[row.key] ??= { published: false });
    if (row.status === 'published') entry.published = true; else entry.open = row.status;
  }
  return out;
}

export type Outcome = 'ok' | 'invalid' | 'conflict';

/** Save the working copy. An open revision is edited in place and goes back to draft. */
export async function saveDraft(actor: string, key: string, en: string, ar: string): Promise<Outcome> {
  const entry = editableKey(key);
  if (!entry) return 'invalid';
  const valueEn = cleanCopy(en, entry.max);
  const valueAr = cleanCopy(ar, entry.max);
  if (!valueEn || !valueAr) return 'invalid';
  if (key === 'visit.map' && !(MAP_LINK.test(valueEn) && MAP_LINK.test(valueAr))) return 'invalid';
  return await transaction(async () => {
    const open = await openRevision(key);
    if (open) {
      await run("UPDATE content_revisions SET value_en = ?, value_ar = ?, status = 'draft', reviewer_email = NULL, updated_at = now() WHERE id = ?", [valueEn, valueAr, open.id]);
    } else {
      await run("INSERT INTO content_revisions (key, value_en, value_ar, status, author_email) VALUES (?, ?, ?, 'draft', ?)", [key, valueEn, valueAr, actor]);
    }
    await audit(actor, 'content.draft', 'content', key);
    return 'ok' as const;
  });
}

const STEP: Record<'submit' | 'approve' | 'publish', { from: RevisionStatus; to: RevisionStatus }> = {
  submit: { from: 'draft', to: 'review' },
  approve: { from: 'review', to: 'approved' },
  publish: { from: 'approved', to: 'published' },
};

/** Moves the open revision one step along draft, review, approved, published. Guarded by its current status. */
export async function advance(actor: string, key: string, step: keyof typeof STEP): Promise<Outcome> {
  if (!editableKey(key)) return 'invalid';
  const { from, to } = STEP[step];
  return await transaction(async () => {
    if (to === 'published') await run("UPDATE content_revisions SET status = 'superseded' WHERE key = ? AND status = 'published'", [key]);
    const moved = await queryOne(
      'UPDATE content_revisions SET status = ?, reviewer_email = CASE WHEN ? = 1 THEN ? ELSE reviewer_email END, updated_at = now() WHERE key = ? AND status = ? RETURNING id',
      [to, step === 'submit' ? 0 : 1, actor, key, from]);
    if (!moved) throw new ConflictError();
    await audit(actor, `content.${step}`, 'content', key);
    return 'ok' as const;
  }).catch((error) => {
    if (error instanceof ConflictError) return 'conflict' as const;
    throw error;
  });
}

class ConflictError extends Error {}

/** Send a review or approved revision back to draft. */
export async function reject(actor: string, key: string): Promise<Outcome> {
  if (!editableKey(key)) return 'invalid';
  const moved = await queryOne("UPDATE content_revisions SET status = 'draft', reviewer_email = NULL, updated_at = now() WHERE key = ? AND status IN ('review','approved') RETURNING id", [key]);
  if (!moved) return 'conflict';
  await audit(actor, 'content.reject', 'content', key);
  return 'ok';
}

/** Copy an earlier revision into the working draft. The live copy does not change until it is published. */
export async function restore(actor: string, key: string, revisionId: number): Promise<Outcome> {
  if (!editableKey(key)) return 'invalid';
  const old = await queryOne<Revision>('SELECT * FROM content_revisions WHERE id = ? AND key = ?', [revisionId, key]);
  if (!old) return 'invalid';
  const outcome = await saveDraft(actor, key, old.value_en, old.value_ar);
  if (outcome === 'ok') await audit(actor, 'content.restore', 'content', `${key}#${revisionId}`);
  return outcome;
}

/** Search and social copy for a page: the published revision when there is one, otherwise the built-in text. */
export async function pageSeoCopy(internal: string, locale: Locale): Promise<{ title: string; description: string }> {
  const { seoCopy, SEO_PAGES } = await import('./seo-copy');
  const base = seoCopy(internal, locale);
  const name = SEO_PAGES.find(([path]) => path === internal)?.[1];
  if (!name) return base;
  const published = await publishedContent();
  return {
    title: published[`seo.${name}.title`]?.[locale] || base.title,
    description: published[`seo.${name}.description`]?.[locale] || base.description,
  };
}
