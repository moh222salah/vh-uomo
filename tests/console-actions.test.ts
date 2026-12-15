import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireStaff = vi.fn();
const query = vi.fn();
const queryOne = vi.fn();
const run = vi.fn();
const audit = vi.fn();
const transaction = vi.fn(async (callback: () => Promise<unknown>) => callback());
const redirect = vi.fn((url: string): never => { throw new Error(`REDIRECT:${url}`); });

vi.mock('@/lib/auth', () => ({ requireStaff, requireCan: (_permission: string, next?: string) => requireStaff(next) }));
vi.mock('@/lib/db', () => ({ audit, query, queryOne, run, transaction }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/lib/i18n', async (original) => ({ ...(await original<typeof import('@/lib/i18n')>()), getLocale: async () => 'en' }));

describe('console product authoring', () => {
  beforeEach(() => {
    requireStaff.mockReset().mockResolvedValue({ id: 1, email: 'owner@vhuomo.example', role: 'owner' });
    query.mockReset();
    queryOne.mockReset().mockResolvedValueOnce(null).mockResolvedValueOnce({ slug: 'formal-suits' });
    run.mockReset()
      .mockResolvedValueOnce({ changes: 1, lastInsertRowid: 42 })
      .mockResolvedValueOnce({ changes: 1, lastInsertRowid: 101 })
      .mockResolvedValueOnce({ changes: 1, lastInsertRowid: 102 });
    audit.mockReset();
    transaction.mockReset().mockImplementation(async (callback: () => Promise<unknown>) => callback());
    redirect.mockReset().mockImplementation((url: string): never => { throw new Error(`REDIRECT:${url}`); });
  });

  it('creates a bilingual unpublished product and one variant per selected size', async () => {
    const { createProductAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('slug', 'midnight-navy-suit');
    form.set('collectionSlug', 'formal-suits');
    form.set('nameAr', 'بدلة كحلي منتصف الليل');
    form.set('nameEn', 'Midnight Navy Suit');
    form.set('summaryAr', 'بدلة صوف إيطالي بقصة دقيقة ولمسة راقية تناسب المناسبات الرسمية.');
    form.set('summaryEn', 'Italian wool tailoring with a precise silhouette and a refined finish for formal occasions.');
    form.set('storyAr', 'صُممت هذه القطعة لتجمع بين الراحة والبنية المتوازنة، مع خامة مختارة وتفاصيل خياطة دقيقة تمنحها حضورًا هادئًا يدوم.');
    form.set('storyEn', 'Designed to balance comfort and structure, this piece uses a considered cloth and careful finishing for a composed look that lasts.');
    form.set('priceEgp', '18500');
    form.set('sizes', 'M');
    form.append('sizes', 'L');
    form.set('colorEn', 'Midnight Navy');
    form.set('colorAr', 'كحلي ليلي');
    form.set('colorHex', '#0A2342');
    form.set('initialStock', '3');

    await expect(createProductAction(form)).rejects.toThrow('REDIRECT:');
    expect(query).toHaveBeenCalledWith('LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE');
    expect(run).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('INSERT INTO products'),
      expect.arrayContaining(['midnight-navy-suit', 'formal-suits', null, 'Midnight Navy Suit', 'بدلة كحلي منتصف الليل', expect.any(String), expect.any(String), expect.any(String), expect.any(String), 1850000, 0]),
    );
    expect(run).toHaveBeenNthCalledWith(2, expect.stringContaining('INSERT INTO variants'), [42, 'M', 'Midnight Navy', 'كحلي ليلي', '#0A2342', 'VH-MIDNIGHT-NAVY-SUIT-M-MIDNIGHT-NAVY', 3]);
    expect(run).toHaveBeenNthCalledWith(3, expect.stringContaining('INSERT INTO variants'), [42, 'L', 'Midnight Navy', 'كحلي ليلي', '#0A2342', 'VH-MIDNIGHT-NAVY-SUIT-L-MIDNIGHT-NAVY', 3]);
    expect(audit).toHaveBeenCalledWith('owner@vhuomo.example', 'product.created', 'product', 42, expect.any(String));
    expect(redirect).toHaveBeenCalledWith(expect.stringContaining('saved=created'));
  });

  it('rejects missing bilingual product story before touching the database', async () => {
    const { createProductAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('slug', 'new-suit');
    form.set('nameAr', 'بدلة جديدة');
    form.set('nameEn', 'New Suit');
    form.set('summaryAr', 'وصف مختصر صالح للمنتج الجديد.');
    form.set('summaryEn', 'A valid short description for the new product.');
    form.set('storyAr', 'قصير');
    form.set('storyEn', 'Short');
    form.set('priceEgp', '1000');
    form.set('sizes', 'M');
    form.set('colorEn', 'Navy');
    form.set('colorAr', 'كحلي');
    form.set('colorHex', '#0A2342');

    await expect(createProductAction(form)).rejects.toThrow('REDIRECT:');
    expect(run).not.toHaveBeenCalled();
  });

  it('validates the whole stock sheet and commits row-locked updates with audits', async () => {
    queryOne.mockReset()
      .mockResolvedValueOnce({ id: 7, sku: 'VH-SUIT-M-NAVY', stock: 1 })
      .mockResolvedValueOnce({ id: 8, sku: 'VH-SUIT-L-NAVY', stock: 4 });
    run.mockReset().mockResolvedValue({ changes: 1, lastInsertRowid: 0 });
    const { saveStockSheetAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('returnTo', '/الإدارة/المخزون');
    form.set('stock:7', '3');
    form.set('stock:8', '0');

    await expect(saveStockSheetAction(form)).rejects.toThrow('REDIRECT:');
    expect(transaction).toHaveBeenCalledOnce();
    expect(queryOne).toHaveBeenNthCalledWith(1, 'SELECT id, sku, stock FROM variants WHERE id = ? FOR UPDATE', [7]);
    expect(queryOne).toHaveBeenNthCalledWith(2, 'SELECT id, sku, stock FROM variants WHERE id = ? FOR UPDATE', [8]);
    expect(run).toHaveBeenNthCalledWith(1, 'UPDATE variants SET stock = ? WHERE id = ?', [3, 7]);
    expect(run).toHaveBeenNthCalledWith(2, 'UPDATE variants SET stock = ? WHERE id = ?', [0, 8]);
    expect(audit).toHaveBeenCalledTimes(2);
  });

  it('rejects an invalid stock row before writing any row', async () => {
    const { saveStockSheetAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('stock:7', '5');
    form.set('stock:8', '-1');

    await expect(saveStockSheetAction(form)).rejects.toThrow('REDIRECT:');
    expect(queryOne).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });

  it('creates a bilingual fabric with a transactional audit event', async () => {
    queryOne.mockReset().mockResolvedValueOnce(null);
    run.mockReset().mockResolvedValue({ changes: 1, lastInsertRowid: 0 });
    const { createFabricAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('slug', 'super-120s-merino');
    form.set('nameAr', 'صوف ميرينو سوبر 120');
    form.set('nameEn', 'Super 120s Merino Wool');
    form.set('mill', 'Vitale Barberis Canonico');
    form.set('composition', '100% merino wool');
    form.set('weightGsm', '260');
    form.set('season', 'All season');
    form.set('noteAr', 'نسيج ناعم ومتوازن مناسب للبدل الرسمية طوال العام مع عناية جافة متخصصة.');
    form.set('noteEn', 'A balanced fine cloth for year-round formal tailoring. Dry clean only and store on a broad hanger.');

    await expect(createFabricAction(form)).rejects.toThrow('REDIRECT:');
    expect(query).toHaveBeenCalledWith('LOCK TABLE fabrics IN SHARE ROW EXCLUSIVE MODE');
    expect(run).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO fabrics'),
      ['super-120s-merino', 'Super 120s Merino Wool', 'صوف ميرينو سوبر 120', 'Vitale Barberis Canonico', '100% merino wool', 260, 'All season', expect.any(String), expect.any(String)],
    );
    expect(audit).toHaveBeenCalledWith('owner@vhuomo.example', 'fabric.created', 'fabric', 'super-120s-merino', expect.any(String));
    expect(redirect).toHaveBeenCalledWith(expect.stringContaining('saved=1'));
  });

  it('rejects out-of-range fabric weight before database access', async () => {
    const { createFabricAction } = await import('@/app/console/actions');
    const form = new FormData();
    form.set('slug', 'bad-fabric');
    form.set('nameAr', 'خامة');
    form.set('nameEn', 'Fabric');
    form.set('mill', 'Mill');
    form.set('composition', '100% wool');
    form.set('weightGsm', '20');
    form.set('season', 'All season');
    form.set('noteAr', 'ملاحظات عربية صالحة ومفصلة عن الخامة وطريقة العناية بها.');
    form.set('noteEn', 'A detailed English fabric note that explains care and handling.');

    await expect(createFabricAction(form)).rejects.toThrow('REDIRECT:');
    expect(query).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });
});
