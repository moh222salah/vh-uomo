import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { query, queryOne, run } from './db';
import type { User } from './types';
import { permissionsOf, type Permission } from './permissions';
import { hashRecovery, verifyCode } from './totp';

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

/** Opens a session for a user whose identity is fully proven and sets the cookie. */
export async function signIn(userId: number): Promise<void> {
  await purgeExpiredSessions();
  const token = await createSession(userId);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, await sessionCookieOptions());
}

/** Same-site paths only. `next` may arrive already percent-encoded, so decode before encoding once. */
export function safeTarget(next: string, role: string): string {
  let target = next;
  try { target = decodeURI(next); } catch { target = '/account'; }
  if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) target = '/account';
  if (target === '/account' && (role === 'owner' || role === 'staff')) target = '/admin';
  return encodeURI(target);
}

export const MFA_COOKIE = 'vh_mfa';
const MFA_MINUTES = 5;
const MFA_ATTEMPTS = 5;

export async function hasMfa(userId: number): Promise<boolean> {
  const row = await queryOne<{ totp_secret: string | null }>('SELECT totp_secret FROM users WHERE id = ?', [userId]);
  return Boolean(row?.totp_secret);
}

/** The password was right but a code is still owed: remember who, for a few minutes, in a cookie that opens nothing by itself. */
export async function startChallenge(userId: number): Promise<void> {
  const token = randomBytes(32).toString('hex');
  await run("DELETE FROM mfa_challenges WHERE expires_at <= datetime('now')");
  await run('INSERT INTO mfa_challenges (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [hashToken(token), userId, new Date(Date.now() + MFA_MINUTES * 60_000).toISOString()]);
  const store = await cookies();
  store.set(MFA_COOKIE, token, { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production', maxAge: MFA_MINUTES * 60 });
}

export type ChallengeResult = { ok: true; user: User } | { ok: false; reason: 'expired' | 'wrong' | 'locked' };

/** Checks an authenticator code or a one-time recovery code against the pending challenge. */
export async function completeChallenge(input: string): Promise<ChallengeResult> {
  const store = await cookies();
  const token = store.get(MFA_COOKIE)?.value;
  if (!token) return { ok: false, reason: 'expired' };
  const hash = hashToken(token);
  const challenge = await queryOne<{ user_id: number; attempts: number }>("SELECT user_id, attempts FROM mfa_challenges WHERE token_hash = ? AND expires_at > datetime('now')", [hash]);
  if (!challenge) return { ok: false, reason: 'expired' };
  if (challenge.attempts >= MFA_ATTEMPTS) return { ok: false, reason: 'locked' };
  await run('UPDATE mfa_challenges SET attempts = attempts + 1 WHERE token_hash = ?', [hash]);

  const row = await queryOne<User & { totp_secret: string | null; totp_last_step: number; recovery_codes: string | null }>(
    `SELECT id, email, name, phone, role, membership_tier, membership_since, staff_role, totp_secret, totp_last_step, recovery_codes
       FROM users WHERE id = ? AND disabled_at IS NULL`, [challenge.user_id]);
  if (!row?.totp_secret) return { ok: false, reason: 'expired' };

  const step = verifyCode(row.totp_secret, input, Number(row.totp_last_step));
  let good = false;
  if (step !== null) {
    await run('UPDATE users SET totp_last_step = ? WHERE id = ?', [step, row.id]);
    good = true;
  } else {
    const codes: string[] = row.recovery_codes ? JSON.parse(row.recovery_codes) : [];
    const used = hashRecovery(input);
    if (codes.includes(used)) {
      await run('UPDATE users SET recovery_codes = ? WHERE id = ?', [JSON.stringify(codes.filter((code) => code !== used)), row.id]);
      good = true;
    }
  }
  if (!good) return { ok: false, reason: 'wrong' };
  await run('DELETE FROM mfa_challenges WHERE token_hash = ?', [hash]);
  store.delete(MFA_COOKIE);
  return { ok: true, user: row };
}
