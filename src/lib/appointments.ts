import { audit, query, queryOne, run } from './db';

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
  userId?: number | null;
}

export class AppointmentError extends Error {}

/** The atelier is closed on Fridays. */
export function isClosed(dateIso: string): boolean {
  return new Date(`${dateIso}T00:00:00Z`).getUTCDay() === 5;
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Dates a client may book: from tomorrow, within the horizon, skipping Fridays. */
export function bookableDates(now = new Date(), horizon = BOOKING_HORIZON_DAYS): string[] {
  const dates: string[] = [];
  for (let offset = 1; offset <= horizon; offset += 1) {
    const day = new Date(now.getTime() + offset * 86_400_000).toISOString().slice(0, 10);
    if (!isClosed(day)) dates.push(day);
  }
  return dates;
}

export function takenCounts(dateIso: string): Record<string, number> {
  const rows = query<{ slot: string; taken: number }>(
    `SELECT slot, COUNT(*) AS taken FROM appointments
      WHERE slot LIKE ? AND status IN ('requested', 'confirmed')
      GROUP BY slot`,
    [`${dateIso}T%`],
  );
  // Stored slots are ISO (date + time); callers work with the time of day.
  return Object.fromEntries(rows.map((row) => [row.slot.split('T')[1] ?? row.slot, Number(row.taken)]));
}

export function slotAvailability(dateIso: string): Array<{ slot: string; remaining: number }> {
  const taken = takenCounts(dateIso);
  return ATELIER_SLOTS.map((slot) => ({
    slot,
    remaining: Math.max(0, SLOT_CAPACITY - (taken[slot] ?? 0)),
  }));
}

/** A slot is bookable when the atelier is open, the lead time has passed and it has space. */
export function isSlotBookable(dateIso: string, slot: string, taken: number, now = new Date()): boolean {
  if (isClosed(dateIso)) return false;
  if (!(ATELIER_SLOTS as readonly string[]).includes(slot)) return false;
  const start = new Date(`${dateIso}T${slot}:00Z`);
  if (Number.isNaN(start.getTime())) return false;
  const earliest = now.getTime() + LEAD_TIME_HOURS * 3_600_000;
  if (start.getTime() < earliest) return false;
  return taken < SLOT_CAPACITY;
}

export function bookAppointment(input: AppointmentInput, now = new Date()): number {
  const taken = takenCounts(input.date)[input.slot] ?? 0;
  if (!isSlotBookable(input.date, input.slot, taken, now)) {
    throw new AppointmentError('That slot is no longer available. Choose another time.');
  }
  const inserted = run(
    `INSERT INTO appointments (user_id, name, email, phone, kind, slot, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, 'requested', ?)`,
    [input.userId ?? null, input.name, input.email.toLowerCase(), input.phone, input.kind, `${input.date}T${input.slot}`, input.notes ?? null],
  );
  audit(input.email, 'appointment.requested', 'appointment', inserted.lastInsertRowid, `${input.kind} ${input.date} ${input.slot}`);
  return inserted.lastInsertRowid;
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
  created_at: string;
}

export function listAppointments(limit = 100): AppointmentRow[] {
  return query<AppointmentRow>(`SELECT * FROM appointments ORDER BY slot ASC LIMIT ${Math.max(1, Math.min(500, limit))}`);
}

export function listAppointmentsForEmail(email: string): AppointmentRow[] {
  return query<AppointmentRow>('SELECT * FROM appointments WHERE email = ? ORDER BY slot DESC', [email.toLowerCase()]);
}

export function updateAppointmentStatus(actorEmail: string, id: number, status: 'confirmed' | 'completed' | 'cancelled'): void {
  const appointment = queryOne<AppointmentRow>('SELECT * FROM appointments WHERE id = ?', [id]);
  if (!appointment) throw new AppointmentError('Appointment not found.');
  run('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
  audit(actorEmail, 'appointment.status', 'appointment', id, `${appointment.status} -> ${status}`);
}
