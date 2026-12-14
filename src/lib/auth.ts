import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { query, queryOne, run } from './db';
import type { User } from './types';
import { permissionsOf, type Permission } from './permissions';

export const SESSION_COOKIE = 'vh_session';
const SESSION_DAYS = 30;
const KEY_LENGTH = 64;

/** scrypt hash, stored as scrypt$<salt>$<hash>. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, KEY_LENGTH);
  const expected = Buffer.from(hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Creates a session row and returns the raw token for the cookie. */
export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [hashToken(token), userId, expires]);
  return token;
}

export async function sessionCookieOptions(): Promise<{ httpOnly: true; sameSite: 'lax'; path: '/'; secure: boolean; maxAge: number }> {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await queryOne<User>(
    `SELECT u.id, u.email, u.name, u.phone, u.role, u.membership_tier, u.membership_since, u.staff_role
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.disabled_at IS NULL`,
    [hashToken(token)],
  );
  return row;
}

export async function requireUser(next = '/account'): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireStaff(next = '/admin'): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  if (user.role !== 'staff' && user.role !== 'owner') redirect('/account?denied=admin');
  return user;
}

/** Server-side permission gate for pages and actions; hiding a menu entry is not protection. */
export async function requireCan(permission: Permission, next = '/admin'): Promise<User> {
  const user = await requireStaff(next);
  if (!permissionsOf(user).includes(permission)) redirect('/admin?denied=1');
  return user;
}

export async function destroySessionToken(token: string): Promise<void> {
  await run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
}

export async function purgeExpiredSessions(): Promise<void> {
  await run("DELETE FROM sessions WHERE expires_at <= datetime('now')");
}

export async function findUserByEmail(email: string): Promise<(User & { password_hash: string }) | null> {
  return await queryOne<User & { password_hash: string }>(
    `SELECT id, email, name, phone, role, membership_tier, membership_since, password_hash
       FROM users WHERE email = ? AND disabled_at IS NULL`,
    [email.toLowerCase()],
  );
}

export async function listUsers(): Promise<User[]> {
  return await query<User>('SELECT id, email, name, phone, role, membership_tier, membership_since FROM users ORDER BY id');
}
