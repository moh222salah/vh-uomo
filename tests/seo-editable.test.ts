import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type TestDb } from './helpers/pglite';
import { EDITABLE_KEYS, pageSeoCopy } from '@/lib/content';
import { SEO_COPY, SEO_PAGES } from '@/lib/seo-copy';
import { t } from '@/lib/strings';

describe('editable page SEO', () => {
  let db: TestDb;
  beforeAll(async () => { db = await createTestDb(); });

  it('lists a title and description key for every SEO page, starting from the built-in text', () => {
    for (const [path, name] of SEO_PAGES) {
      expect(EDITABLE_KEYS.some((entry) => entry.key === `seo.${name}.title`)).toBe(true);
      expect(t('en', `seo.${name}.description`)).toBe(SEO_COPY[path]!.en.description);
    }
  });

  it('serves built-in copy until a revision is published, then the published copy', async () => {
    expect((await pageSeoCopy('/atelier', 'en')).title).toBe(SEO_COPY['/atelier']!.en.title);
    await db.query(`INSERT INTO content_revisions (key, value_en, value_ar, status, author_email) VALUES ('seo.atelier.title', 'New title', 'عنوان جديد', 'published', 'o@x.test')`);
    expect(await pageSeoCopy('/atelier', 'en')).toMatchObject({ title: 'New title', description: SEO_COPY['/atelier']!.en.description });
    expect((await pageSeoCopy('/atelier', 'ar')).title).toBe('عنوان جديد');
  });
});
