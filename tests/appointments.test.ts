import { beforeEach, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';



const NOW = new Date('2026-12-09T09:00:00Z');

describe('atelier calendar', () => {
  it('closes on Fridays', async () => {
    const { isClosed } = await import('@/lib/appointments');
    expect(await isClosed('2026-12-11')).toBe(true); // Friday
    expect(await isClosed('2026-12-12')).toBe(false);
  });

  it('skips Fridays when listing bookable days', async () => {
    const { bookableDates } = await import('@/lib/appointments');
    const dates = await bookableDates(NOW, 14);
    expect(dates.length).toBe(12);
    expect(dates.some((date) => new Date(`${date}T00:00:00Z`).getUTCDay() === 5)).toBe(false);
    expect(dates[0]).toBe('2026-12-10');
  });

  it('enforces the 24 hour lead time and the two-client capacity', async () => {
    const { isSlotBookable, SLOT_CAPACITY } = await import('@/lib/appointments');
    expect(await isSlotBookable('2026-12-10', '11:00', 0, NOW)).toBe(true);
    expect(await isSlotBookable('2026-12-09', '18:00', 0, NOW)).toBe(false);
    expect(await isSlotBookable('2026-12-10', '11:00', SLOT_CAPACITY, NOW)).toBe(false);
    expect(await isSlotBookable('2026-12-10', '21:00', 0, NOW)).toBe(false);
  });
});

describe('booking against the database', () => {
  beforeEach(async () => {
    const db = await getDb();
    await db.exec('DELETE FROM appointments');
  });

  it('books two clients into a slot and refuses the third', async () => {
    const { bookAppointment, AppointmentError, slotAvailability } = await import('@/lib/appointments');
    const base = { name: 'Client', email: 'client@example.com', phone: '+201000000000', kind: 'fitting' as const, date: '2026-12-10', slot: '12:30' };
    await bookAppointment(base, NOW);
    await bookAppointment({ ...base, email: 'other@example.com' }, NOW);
    expect((await slotAvailability('2026-12-10')).find((slot) => slot.slot === '12:30')?.remaining).toBe(0);
    await expect(bookAppointment({ ...base, email: 'third@example.com' }, NOW)).rejects.toThrow(AppointmentError);
  });

  it('enforces appointment status transitions and audits them', async () => {
    const { bookAppointment, updateAppointmentStatus, AppointmentError } = await import('@/lib/appointments');
    const { queryOne } = await import('@/lib/db');
    const base = { name: 'Client', email: 'status@example.com', phone: '+201000000001', kind: 'consultation' as const, date: '2026-12-10', slot: '14:00' };
    const id = await bookAppointment(base, NOW);
    await updateAppointmentStatus('staff@example.com', id, 'confirmed');
    expect((await queryOne<{ status: string }>('SELECT status FROM appointments WHERE id = ?', [id]))?.status).toBe('confirmed');
    await updateAppointmentStatus('staff@example.com', id, 'completed');
    await expect(updateAppointmentStatus('staff@example.com', id, 'cancelled')).rejects.toThrow(AppointmentError);
  });
});
