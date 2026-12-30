import { audit, query, queryOne, run, transaction } from './db';
import type { FittingBrief } from './fitting-brief';

export const ATELIER_SLOTS = [
  '11:00', '11:45', '12:30', '13:15', '14:00', '15:00',
  '15:45', '16:30', '17:15', '18:00', '18:45', '19:30',
] as const;

export const SLOT_CAPACITY = 2;
export const LEAD_TIME_HOURS = 24;
export const BOOKING_HORIZON_DAYS = 21;

export interface AppointmentInput {
  name: string;
  email: string;
  phone: string;
  kind: 'fitting' | 'consultation';
  date: string;
  slot: string;
  notes?: string;
  /** What the client wants made: garment, cloth, colour, size and cut. */
  brief?: FittingBrief | null;
  userId?: number | null;
}

export class AppointmentError extends Error {}

/** The atelier is closed on Fridays. */
export async function isClosed(dateIso: string): Promise<boolean> {
  return new Date(`${dateIso}T00:00:00Z`).getUTCDay() === 5;
}

export async function todayIso(now = new Date()): Promise<string> {
  return now.toISOString().slice(0, 10);
}

/** Dates a client may book: from tomorrow, within the horizon, skipping Fridays. */
export async function bookableDates(now = new Date(), horizon = BOOKING_HORIZON_DAYS): Promise<string[]> {
  const dates: string[] = [];
  const earliest = now.getTime() + LEAD_TIME_HOURS * 3_600_000;
  const lastSlot = ATELIER_SLOTS[ATELIER_SLOTS.length - 1];
  for (let offset = 1; offset <= horizon; offset += 1) {
    const day = new Date(now.getTime() + offset * 86_400_000).toISOString().slice(0, 10);
    if (await isClosed(day)) continue;
    // A day whose last slot is already inside the lead window has nothing to offer; offering it
    // gave the client a calendar full of times the server refuses.
    if (new Date(`${day}T${lastSlot}:00Z`).getTime() < earliest) continue;
    dates.push(day);
  }
  return dates;
}

export async function takenCounts(dateIso: string): Promise<Record<string, number>> {
  const rows = await query<{ slot: string; taken: number }>(
    `SELECT slot, COUNT(*) AS taken FROM appointments
      WHERE slot LIKE ? AND status IN ('requested', 'confirmed')
      GROUP BY slot`,
    [`${dateIso}T%`],
  );
  // Stored slots are ISO (date + time); callers work with the time of day.
  return Object.fromEntries(rows.map((row) => [row.slot.split('T')[1] ?? row.slot, Number(row.taken)]));
}

export async function slotAvailability(dateIso: string): Promise<{ slot: string; remaining: number }[]> {
  const taken = await takenCounts(dateIso);
  const now = new Date();
  const rows: Array<{ slot: string; remaining: number }> = [];
  for (const slot of ATELIER_SLOTS) {
    const used = taken[slot] ?? 0;
    // A slot inside the lead window, or on a closed day, is not offered at all: before this,
    // the calendar showed slots the server then refused with "that slot is no longer available".
    const bookable = await isSlotBookable(dateIso, slot, used, now);
    rows.push({ slot, remaining: bookable ? Math.max(0, SLOT_CAPACITY - used) : 0 });
  }
  return rows;
}

/** A slot is bookable when the atelier is open, the lead time has passed and it has space. */
export async function isSlotBookable(dateIso: string, slot: string, taken: number, now = new Date()): Promise<boolean> {
  if (await isClosed(dateIso)) return false;
  if (!(ATELIER_SLOTS as readonly string[]).includes(slot)) return false;
  const start = new Date(`${dateIso}T${slot}:00Z`);
  if (Number.isNaN(start.getTime())) return false;
  const earliest = now.getTime() + LEAD_TIME_HOURS * 3_600_000;
  if (start.getTime() < earliest) return false;
  return taken < SLOT_CAPACITY;
}

export async function bookAppointment(input: AppointmentInput, now = new Date()): Promise<number> {
  const slotKey = `${input.date}T${input.slot}`;
  return await transaction(async () => {
    // A unique lock row serialises competing bookings for this exact slot across app instances.
    await run('INSERT INTO appointment_slot_locks (slot) VALUES (?) ON CONFLICT (slot) DO NOTHING', [slotKey]);
    await queryOne<{ slot: string }>('SELECT slot FROM appointment_slot_locks WHERE slot = ? FOR UPDATE', [slotKey]);

    const taken = (await takenCounts(input.date))[input.slot] ?? 0;
    if (!await isSlotBookable(input.date, input.slot, taken, now)) {
      throw new AppointmentError('That slot is no longer available. Choose another time.');
    }
    const inserted = await run(
      `INSERT INTO appointments (user_id, name, email, phone, kind, slot, status, notes, brief)
       VALUES (?, ?, ?, ?, ?, ?, 'requested', ?, ?) RETURNING id`,
      [input.userId ?? null, input.name, input.email.toLowerCase(), input.phone, input.kind, slotKey, input.notes ?? null, input.brief ? JSON.stringify(input.brief) : null],
    );
    await audit(input.email, 'appointment.requested', 'appointment', inserted.lastInsertRowid, `${input.kind} ${input.date} ${input.slot}`);
    return inserted.lastInsertRowid;
  });
}

export interface AppointmentRow {
  id: number;
  user_id: number | null;
  name: string;
  email: string;
  phone: string;
  kind: string;
  slot: string;
  status: string;
  notes: string | null;
  brief: string | null;
  created_at: string;
}

export async function listAppointments(limit = 100): Promise<AppointmentRow[]> {
  return await query<AppointmentRow>(`SELECT * FROM appointments ORDER BY slot ASC LIMIT ${Math.max(1, Math.min(500, limit))}`);
}

export async function listAppointmentsForUser(userId: number): Promise<AppointmentRow[]> {
  return await query<AppointmentRow>('SELECT * FROM appointments WHERE user_id = ? ORDER BY slot DESC', [userId]);
}

const APPOINTMENT_TRANSITIONS: Record<string, string[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export async function updateAppointmentStatus(actorEmail: string, id: number, status: 'confirmed' | 'completed' | 'cancelled'): Promise<void> {
  await transaction(async () => {
    const appointment = await queryOne<AppointmentRow>('SELECT * FROM appointments WHERE id = ? FOR UPDATE', [id]);
    if (!appointment) throw new AppointmentError('Appointment not found.');
    if (!APPOINTMENT_TRANSITIONS[appointment.status]?.includes(status)) {
      throw new AppointmentError(`An appointment cannot move from ${appointment.status} to ${status}.`);
    }
    await run('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
    await audit(actorEmail, 'appointment.status', 'appointment', id, `${appointment.status} -> ${status}`);
  });
}
