'use server';

import { throttle } from '@/lib/throttle';
import { createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { findUserByEmail, requireStaff, SESSION_COOKIE, verifyPassword } from '@/lib/auth';
import { audit, queryOne, run } from '@/lib/db';
import { hashRecovery, newRecoveryCodes, newSecret, verifyCode } from '@/lib/totp';
import type { FormState } from '@/lib/forms';

export async function beginMfaAction(): Promise<void> {
  const staff = await requireStaff('/admin/security');
  const row = await queryOne<{ totp_secret: string | null }>('SELECT totp_secret FROM users WHERE id = ?', [staff.id]);
  if (row?.totp_secret) return;
  await run('UPDATE users SET totp_pending = ? WHERE id = ?', [newSecret(), staff.id]);
  revalidatePath('/admin/security');
}

export async function enableMfaAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireStaff('/admin/security');
  if (!(await throttle(`mfa-enable:${staff.id}`)).allowed) return { errors: {}, message: 'Too many attempts. Try again later.' };
  const row = await queryOne<{ totp_pending: string | null }>('SELECT totp_pending FROM users WHERE id = ?', [staff.id]);
  if (!row?.totp_pending) return { errors: {}, message: 'Start again: there is no pending setup.' };
  const step = verifyCode(row.totp_pending, String(formData.get('code') ?? ''));
  if (step === null) return { errors: { code: 'That code is not right.' } };
  const codes = newRecoveryCodes();
  await run('UPDATE users SET totp_secret = totp_pending, totp_pending = NULL, totp_last_step = ?, recovery_codes = ? WHERE id = ?', [step, JSON.stringify(codes.map(hashRecovery)), staff.id]);
  await audit(staff.email, 'user.mfa.enable', 'user', staff.id);
  revalidatePath('/admin/security');
  return { errors: {}, ok: true, message: 'Two-step verification is on. Keep these recovery codes somewhere safe: each works once and they are not shown again.', codes };
}

export async function disableMfaAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const staff = await requireStaff('/admin/security');
  if (!(await throttle(`mfa-disable:${staff.id}`)).allowed) return { errors: {}, message: 'Too many attempts. Try again later.' };
  const record = await findUserByEmail(staff.email);
  const row = await queryOne<{ totp_secret: string | null; totp_last_step: number }>('SELECT totp_secret, totp_last_step FROM users WHERE id = ?', [staff.id]);
  if (!record || !row?.totp_secret) return { errors: {}, message: 'Two-step verification is not on.' };
  if (!await verifyPassword(String(formData.get('password') ?? ''), record.password_hash)) return { errors: { password: 'That is not your password.' } };
  if (verifyCode(row.totp_secret, String(formData.get('code') ?? ''), Number(row.totp_last_step)) === null) return { errors: { code: 'That code is not right.' } };
  await run('UPDATE users SET totp_secret = NULL, totp_pending = NULL, recovery_codes = NULL, totp_last_step = 0 WHERE id = ?', [staff.id]);
  await audit(staff.email, 'user.mfa.disable', 'user', staff.id);
  revalidatePath('/admin/security');
  return { errors: {}, ok: true, message: 'Two-step verification is off.' };
}

/** Signs out every other device of this account, keeping the current one. */
export async function endOtherSessionsAction(): Promise<void> {
  const staff = await requireStaff('/admin/security');
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return;
  await run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [staff.id, createHash('sha256').update(token).digest('hex')]);
  await audit(staff.email, 'user.sessions.end', 'user', staff.id, 'other sessions ended');
  revalidatePath('/admin/security');
}
