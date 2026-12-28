import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';
import { advance, contentText, openRevision, publishedContent, reject, restore, saveDraft, unpublish } from '@/lib/content';
import { permissionsOf } from '@/lib/permissions';

const KEY = 'home.hero.title';

describe('content workflow', () => {
  beforeAll(async () => { await getDb(); });
  beforeEach(async () => { await (await getDb()).reset(); });

  it('rejects keys that are not editable and empty copy', async () => {
    expect(await saveDraft('a@x.test', 'users.password', 'x', 'y')).toBe('invalid');
    expect(await saveDraft('a@x.test', KEY, 'Only English', '  ')).toBe('invalid');
  });

  it('keeps the live copy until publish and walks draft, review, approved, published', async () => {
    expect(await saveDraft('writer@x.test', KEY, 'New title', 'عنوان جديد')).toBe('ok');
    expect(await publishedContent()).toEqual({});
    expect(await advance('writer@x.test', KEY, 'submit')).toBe('ok');
    expect(await advance('boss@x.test', KEY, 'publish')).toBe('conflict'); // cannot skip approval
    expect(await advance('boss@x.test', KEY, 'approve')).toBe('ok');
    expect(await advance('boss@x.test', KEY, 'publish')).toBe('ok');
    expect((await publishedContent())[KEY]).toEqual({ en: 'New title', ar: 'عنوان جديد' });
    expect(await openRevision(KEY)).toBeNull();
    expect((await contentText('ar'))(KEY)).toBe('عنوان جديد');
  });

  it('falls back to built-in text and supersedes the previous publication', async () => {
    expect((await contentText('en'))(KEY)).toContain('measured in millimetres');
    for (const [en, ar] of [['One', 'واحد'], ['Two', 'اثنان']] as const) {
      await saveDraft('w@x.test', KEY, en, ar);
      await advance('w@x.test', KEY, 'submit');
      await advance('b@x.test', KEY, 'approve');
      await advance('b@x.test', KEY, 'publish');
    }
    const db = await getDb();
    const rows = (await db.query("SELECT status FROM content_revisions WHERE key = $1 ORDER BY id", [KEY])).rows as { status: string }[];
    expect(rows.map((r) => r.status)).toEqual(['superseded', 'published']);
  });

  it('editing a reviewed draft sends it back to draft, and reject returns it', async () => {
    await saveDraft('w@x.test', KEY, 'A', 'أ');
    await advance('w@x.test', KEY, 'submit');
    await saveDraft('w@x.test', KEY, 'B', 'ب');
    expect((await openRevision(KEY))?.status).toBe('draft');
    await advance('w@x.test', KEY, 'submit');
    expect(await reject('b@x.test', KEY)).toBe('ok');
    expect(await reject('b@x.test', KEY)).toBe('conflict');
  });

  it('restores an older revision as a new draft without touching the live copy', async () => {
    await saveDraft('w@x.test', KEY, 'Old', 'قديم');
    await advance('w@x.test', KEY, 'submit'); await advance('b@x.test', KEY, 'approve'); await advance('b@x.test', KEY, 'publish');
    const db = await getDb();
    const id = ((await db.query("SELECT id FROM content_revisions WHERE status = 'published'")).rows[0] as { id: number }).id;
    await saveDraft('w@x.test', KEY, 'Newer', 'أحدث');
    await advance('w@x.test', KEY, 'submit'); await advance('b@x.test', KEY, 'approve'); await advance('b@x.test', KEY, 'publish');
    expect(await restore('w@x.test', KEY, id)).toBe('ok');
    expect((await openRevision(KEY))?.value_en).toBe('Old');
    expect((await publishedContent())[KEY]?.en).toBe('Newer');
  });
});

describe('content permissions', () => {
  it('lets an editor draft but not publish, and a reviewer publish', () => {
    expect(permissionsOf({ role: 'staff', staff_role: 'content' })).toEqual(['content']);
    expect(permissionsOf({ role: 'staff', staff_role: 'reviewer' })).toContain('publish');
    expect(permissionsOf({ role: 'staff', staff_role: 'sales' })).not.toContain('content');
    expect(permissionsOf({ role: 'owner' })).toContain('publish');
  });
});

describe('optional home sections', () => {
  beforeAll(async () => { await getDb(); });
  beforeEach(async () => { await (await getDb()).reset(); });

  it('accepts only Google Maps links for the map', async () => {
    expect(await saveDraft('w@x.test', 'visit.map', 'javascript:alert(1)', 'javascript:alert(1)')).toBe('invalid');
    expect(await saveDraft('w@x.test', 'visit.map', 'https://google.com.evil.test/maps', 'https://maps.app.goo.gl/abc')).toBe('invalid');
    expect(await saveDraft('w@x.test', 'visit.map', 'https://maps.app.goo.gl/abc', 'https://maps.app.goo.gl/abc')).toBe('ok');
  });

  it('removes an optional section from the site, and never a built-in one', async () => {
    const key = 'review.1.quote';
    await saveDraft('w@x.test', key, 'A', 'أ');
    await advance('w@x.test', key, 'submit'); await advance('b@x.test', key, 'approve'); await advance('b@x.test', key, 'publish');
    expect(await unpublish('b@x.test', key)).toBe('ok');
    expect(await publishedContent()).toEqual({});
    expect(await unpublish('b@x.test', KEY)).toBe('invalid');
  });
});
