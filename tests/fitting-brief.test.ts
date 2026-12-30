import { beforeEach, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const TODAY = '2026-12-30';

describe('fitting brief', () => {
  it('keeps what the form offered and drops empty fields', async () => {
    const { parseBrief } = await import('@/lib/fitting-brief');
    const { brief, errors } = parseBrief(
      form({ garment: 'three_piece', colour: 'navy', size: '52', height_cm: '178', fabric: 'wool', needed_by: '2027-02-01', lapel: '' }),
      ['wool'], [], TODAY,
    );
    expect(errors).toEqual({});
    expect(brief).toEqual({ garment: 'three_piece', colour: 'navy', size: '52', height_cm: 178, fabric: 'wool', needed_by: '2027-02-01' });
  });

  it('returns no brief when nothing was chosen', async () => {
    const { parseBrief } = await import('@/lib/fitting-brief');
    expect(parseBrief(form({}), [], [], TODAY)).toEqual({ brief: null, errors: {} });
  });

  it('refuses values the form never offered', async () => {
    const { parseBrief } = await import('@/lib/fitting-brief');
    const { errors } = parseBrief(
      form({ garment: 'cape', size: '99', fabric: 'unknown', height_cm: '20', weight_kg: 'abc', needed_by: '2020-01-01', monogram: 'x'.repeat(30) }),
      ['wool'], [], TODAY,
    );
    expect(Object.keys(errors).sort()).toEqual(['fabric', 'garment', 'height_cm', 'monogram', 'needed_by', 'size', 'weight_kg']);
  });

  it('ignores an unknown reference product instead of storing it', async () => {
    const { parseBrief } = await import('@/lib/fitting-brief');
    expect(parseBrief(form({ product: 'nope', garment: 'blazer' }), [], ['real'], TODAY).brief).toEqual({ garment: 'blazer' });
  });

  it('describes a brief in either language', async () => {
    const { briefLines } = await import('@/lib/fitting-brief');
    const brief = { garment: 'tuxedo', make: 'made_to_measure', colour: 'black', size: '50' };
    expect(briefLines(brief, 'en')).toEqual(['Tuxedo · Made to measure', 'Black', 'Size 50']);
    expect(briefLines(brief, 'ar')[0]).toBe('تكسيدو · تفصيل على المقاس');
    expect(briefLines(null, 'en')).toEqual([]);
  });
});

describe('brief stored with a booking', () => {
  beforeEach(async () => {
    const db = await getDb();
    await db.exec('DELETE FROM appointments');
  });

  it('is saved with the appointment and read back', async () => {
    const { bookAppointment, listAppointments } = await import('@/lib/appointments');
    const { readBrief } = await import('@/lib/fitting-brief');
    const base = { name: 'Client', email: 'brief@example.com', phone: '+201000000000', kind: 'fitting' as const, date: '2026-12-31', slot: '11:00' };
    await bookAppointment({ ...base, brief: { garment: 'two_piece', colour: 'grey' } }, new Date('2026-12-29T09:00:00Z'));
    await bookAppointment({ ...base, slot: '11:45' }, new Date('2026-12-29T09:00:00Z'));
    const rows = await listAppointments();
    expect(readBrief(rows.find((r) => r.slot.endsWith('11:00'))?.brief)).toEqual({ garment: 'two_piece', colour: 'grey' });
    expect(rows.find((r) => r.slot.endsWith('11:45'))?.brief).toBeNull();
  });
});
