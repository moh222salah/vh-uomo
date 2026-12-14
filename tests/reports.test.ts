import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb } from './helpers/pglite';
import { REPORTS, reportCounts, reportCsv, toCsv } from '@/lib/reports';

describe('admin reports', () => {
  beforeAll(async () => {
    await createTestDb();
  });

  it('neutralises spreadsheet formulas and quotes', () => {
    expect(toCsv(['a'], [['=SUM(A1)'], ['say "hi"']])).toBe('"a"\n"\'=SUM(A1)"\n"say ""hi"""');
  });

  it('runs every report against the real schema', async () => {
    for (const kind of REPORTS) {
      const csv = await reportCsv(kind);
      expect(csv.split('\n')[0]).toMatch(/^"/);
    }
    const counts = await reportCounts();
    expect(Object.keys(counts).sort()).toEqual([...REPORTS].sort());
  });
});
