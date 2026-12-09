import { beforeEach, describe, expect, it } from 'vitest';

process.env.DATABASE_PATH = ':memory:';

const NOW = new Date('2026-12-09T09:00:00Z');

describe('atelier calendar', () => {
  it('closes on Fridays', async () => {
    const { isClosed } = await import('@/lib/appointments');
    expect(isClosed('2026-12-11')).toBe(true); // Friday
    expect(isClosed('2026-12-12')).toBe(false);
  });

  it('skips Fridays when listing bookable days', async () => {
    const { bookableDates } = await import('@/lib/appointments');
    const dates = bookableDates(NOW, 14);
    expect(dates.length).toBe(12);
    expect(dates.some((date) => new Date(`${date}T00:00:00Z`).getUTCDay() === 5)).toBe(false);
    expect(dates[0]).toBe('2026-12-10');
  });

  it('enforces the 24 hour lead time and the two-client capacity', async () => {
    const { isSlotBookable, SLOT_CAPACITY } = await import('@/lib/appointments');
    expect(isSlotBookable('2026-12-10', '11:00', 0, NOW)).toBe(true);
    expect(isSlotBookable('2026-12-09', '18:00', 0, NOW)).toBe(false);
    expect(isSlotBookable('2026-12-10', '11:00', SLOT_CAPACITY, NOW)).toBe(false);
    expect(isSlotBookable('2026-12-10', '21:00', 0, NOW)).toBe(false);
  });
});

describe('booking against the database', () => {
  beforeEach(async () => {
    const { db } = await import('@/lib/db');
    db().exec('DELETE FROM appointments');
  });

  it('books two clients into a slot and refuses the third', async () => {
    const { bookAppointment, AppointmentError, slotAvailability } = await import('@/lib/appointments');
    const base = { name: 'Client', email: 'client@example.com', phone: '+201000000000', kind: 'fitting' as const, date: '2026-12-10', slot: '12:30' };
    bookAppointment(base, NOW);
    bookAppointment({ ...base, email: 'other@example.com' }, NOW);
    expect(slotAvailability('2026-12-10').find((slot) => slot.slot === '12:30')?.remaining).toBe(0);
    expect(() => bookAppointment({ ...base, email: 'third@example.com' }, NOW)).toThrow(AppointmentError);
  });
});
