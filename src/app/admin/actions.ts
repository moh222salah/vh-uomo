'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { hashPassword, requireCan } from '@/lib/auth';
import { audit, queryOne, run, transaction } from '@/lib/db';
import { cookies, headers } from 'next/headers';
import { STAFF_ROLES } from '@/lib/permissions';
import { LOCALE_COOKIE } from '@/lib/strings';
import { isEmail, passwordProblem } from '@/lib/validation';

const TIERS = ['none', 'silver', 'gold', 'noir'];
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();

async function applyTier(actor: string, userId: number, tier: string) {
  const changed = await run(
    `UPDATE users SET membership_tier = ?, membership_since = CASE WHEN ? = 'none' THEN NULL ELSE COALESCE(membership_since, ?) END
      WHERE id = ? AND role = 'customer'`,
    [tier, tier, new Date().toISOString().slice(0, 10), userId],
  );
  if (changed.changes) await audit(actor, 'user.tier', 'user', userId, tier);
}

export async function setTierAction(form: FormData): Promise<void> {
  const staff = await requireCan('customers');
  const id = Number(form.get('id'));
  const tier = text(form, 'tier');
  if (Number.isInteger(id) && TIERS.includes(tier)) await applyTier(staff.email, id, tier);
  revalidatePath(`/admin/customers/${id}`);
  redirect(`/admin/customers/${id}?saved=1`);
}

/** Accepting a signed-in client's request also sets their tier. Nothing is e-mailed. */
export async function reviewPriveAction(form: FormData): Promise<void> {
  const staff = await requireCan('customers');
  const id = Number(form.get('id'));
  const decision = text(form, 'decision');
  const tier = text(form, 'tier');
  if (Number.isInteger(id) && ['invited', 'declined'].includes(decision) && TIERS.includes(tier)) {
    await transaction(async () => {
      const request = await queryOne<{ user_id: number | null }>(
        "UPDATE prive_requests SET status = ? WHERE id = ? AND status = 'pending' RETURNING user_id", [decision, id]);
      if (!request) return;
      await audit(staff.email, 'prive.reviewed', 'prive_request', id, decision);
      if (decision === 'invited' && request.user_id && tier !== 'none') await applyTier(staff.email, request.user_id, tier);
    });
  }
  revalidatePath('/admin/prive');
  redirect('/admin/prive');
}

export async function createStaffAction(form: FormData): Promise<void> {
  const actor = await requireCan('team');
  const name = text(form, 'name').slice(0, 120);
  const email = text(form, 'email').toLowerCase();
  const password = String(form.get('password') ?? '');
  const role = text(form, 'staffRole');
  let error = '';
  if (name.length < 3 || !isEmail(email) || !(role in STAFF_ROLES)) error = 'fields';
  else if (passwordProblem(password)) error = 'password';
  // An existing account is never promoted here: whoever registered it keeps its password.
  else if (await queryOne('SELECT id FROM users WHERE email = ?', [email])) error = 'exists';
  else {
    const row = await run(
      "INSERT INTO users (email, password_hash, name, role, staff_role) VALUES (?, ?, ?, 'staff', ?) RETURNING id",
      [email, await hashPassword(password), name, role]);
    await audit(actor.email, 'staff.created', 'user', row.lastInsertRowid, role);
  }
  revalidatePath('/admin/team');
  redirect(`/admin/team?${error ? `error=${error}` : 'saved=1'}`);
}

export async function updateStaffAction(form: FormData): Promise<void> {
  const actor = await requireCan('team');
  const id = Number(form.get('id'));
  const role = text(form, 'staffRole');
  const disable = text(form, 'intent') === 'disable';
  if (Number.isInteger(id) && role in STAFF_ROLES) {
    // role = 'staff' in the WHERE clause: an owner can never be demoted or disabled from here.
    const changed = await run(
      "UPDATE users SET staff_role = ?, disabled_at = CASE WHEN ? = 1 THEN now() ELSE NULL END WHERE id = ? AND role = 'staff'",
      [role, disable ? 1 : 0, id]);
    if (changed.changes) {
      if (disable) await run('DELETE FROM sessions WHERE user_id = ?', [id]);
      await audit(actor.email, 'staff.updated', 'user', id, `${role}${disable ? ' · disabled' : ''}`);
    }
  }
  revalidatePath('/admin/team');
  redirect('/admin/team?saved=1');
}

/** Language switch for the admin workspace: set the cookie, stay on the same admin page. */
export async function setAdminLocaleAction(form: FormData): Promise<void> {
  const locale = form.get('locale') === 'ar' ? 'ar' : 'en';
  (await cookies()).set(LOCALE_COOKIE, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  let back = '/admin';
  try {
    const url = new URL((await headers()).get('referer') ?? '');
    if (/^\/(?:[a-z]{2}\/)?(?:admin|console)(?:\/|$)/.test(url.pathname)) back = url.pathname + url.search;
  } catch { /* no referer: land on the dashboard */ }
  redirect(back);
}
