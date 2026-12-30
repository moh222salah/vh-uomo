'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ensureCartToken, addItem, CartError, removeItem, setQty } from '@/lib/cart';
import { placeOrder, OrderError, updateOrderStatus, nextStatuses } from '@/lib/orders';
import {
  AppointmentError, bookAppointment, updateAppointmentStatus,
} from '@/lib/appointments';
import {
  completeChallenge, createSession, destroySessionToken, findUserByEmail, getCurrentUser, hasMfa, hashPassword, purgeExpiredSessions,
  requireCan, safeTarget, signIn, startChallenge, SESSION_COOKIE, sessionCookieOptions, verifyPassword,
} from '@/lib/auth';
import { LOCALE_COOKIE } from '@/lib/i18n';
import { normalizePhone, passwordProblem, validateCheckout, validateRegistration } from '@/lib/validation';
import { throttle } from '@/lib/throttle';
import { internalFromEnglish, publicPath, toInternal } from '@/lib/routes';
import { queryOne, run, audit } from '@/lib/db';
import { updateProfile } from '@/lib/portal';
import { listFabrics, listProducts } from '@/lib/catalog';
import { parseBrief } from '@/lib/fitting-brief';
import { canViewOrder, grantOrderAccess } from '@/lib/order-access';
import type { OrderStatus } from '@/lib/types';
import type { FormState } from '@/lib/forms';

/**
 * The caller's address, for the form rate limits. Behind Vercel every request carries
 * x-forwarded-for; a local run has neither header, so it shares one bucket.
 */
async function clientKey(scope: string): Promise<string> {
  const list = await headers();
  const forwarded = list.get('x-forwarded-for') ?? '';
  const ip = forwarded.split(',')[0]?.trim() || list.get('x-real-ip') || 'local';
  return `${scope}:${ip}`;
}

export async function setLocale(formData: FormData): Promise<void> {
  const locale = formData.get('locale') === 'ar' ? 'ar' : 'en';
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  revalidatePath('/', 'layout');

  // The address is the language now: Arabic at the bare path, English under /en. Setting the
  // cookie alone left the visitor on the same URL with the same language, so the switch has to
  // move them to the other address of the page they were reading.
  const referer = (await headers()).get('referer') ?? '';
  let internal = '/';
  try {
    const pathname = decodeURIComponent(new URL(referer).pathname);
    internal = internalFromEnglish(pathname) ?? toInternal(pathname) ?? pathname;
  } catch {
    internal = '/';
  }
  redirect(encodeURI(publicPath(internal, locale)));
}

export async function addToCartAction(formData: FormData): Promise<void> {
  const variantId = Number(formData.get('variantId'));
  const qty = Number(formData.get('qty') ?? 1);
  if (!Number.isInteger(variantId) || variantId <= 0) redirect('/collections?error=variant');
  const token = await ensureCartToken();
  try {
    await addItem(token, variantId, Number.isFinite(qty) ? qty : 1);
  } catch (error) {
    const message = error instanceof CartError ? error.message : 'Could not add this piece to the cart.';
    redirect(`/cart?error=${encodeURIComponent(message)}`);
  }
  revalidatePath('/cart');
  redirect('/cart');
}

export async function updateCartLineAction(formData: FormData): Promise<void> {
  const variantId = Number(formData.get('variantId'));
  const qty = Number(formData.get('qty'));
  const token = await ensureCartToken();
  if (Number.isInteger(variantId)) await setQty(token, variantId, Number.isFinite(qty) ? qty : 0);
  revalidatePath('/cart');
  redirect('/cart');
}

export async function removeCartLineAction(formData: FormData): Promise<void> {
  const variantId = Number(formData.get('variantId'));
  const token = await ensureCartToken();
  if (Number.isInteger(variantId)) await removeItem(token, variantId);
  revalidatePath('/cart');
  redirect('/cart');
}

export async function checkoutAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = validateCheckout(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  // The limiter runs after validation: a submission the server already refused for its fields
  // must be answered with those fields, not with a limiter message that hides them.
  const limit = await throttle(await clientKey('checkout'), 10, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { errors: {}, message: 'Too many orders from this connection. Try again later, or message us on WhatsApp.' };
  }

  const token = await ensureCartToken();
  const user = await getCurrentUser();
  let orderNumber: string;
  try {
    const placed = await placeOrder(token, parsed.value, user);
    orderNumber = placed.orderNumber;
    await grantOrderAccess(orderNumber);
  } catch (error) {
    if (error instanceof OrderError) return { errors: {}, message: error.message };
    throw error;
  }
  revalidatePath('/admin');
  // The Arabic path is the public address of the confirmation page. Redirecting straight to
  // the internal English route left the address bar in English after checkout.
  redirect(encodeURI(`/الدفع/تم/${orderNumber}`));
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = String(formData.get('next') ?? '/account');
  if (!email || !password) return { errors: { email: 'Enter your email and password.' } };

  // Per address-and-connection, so a stranger cannot lock the owner out; per connection, against spraying.
  const origin = await clientKey('login');
  const perAccount = await throttle(`${origin}:${email}`);
  const limit = perAccount.allowed ? await throttle(origin, 30) : perAccount;
  if (!limit.allowed) {
    return { errors: {}, message: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.` };
  }

  const user = await findUserByEmail(email);
  if (!user || !await verifyPassword(password, user.password_hash)) {
    return { errors: {}, message: 'Email or password is incorrect.' };
  }

  // Staff with a second factor owe a code before any session exists.
  if ((user.role === 'owner' || user.role === 'staff') && await hasMfa(user.id)) {
    await startChallenge(user.id);
    return { errors: {}, mfa: true };
  }
  await signIn(user.id);
  redirect(safeTarget(next, user.role));
}

export async function mfaLoginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const next = String(formData.get('next') ?? '/account');
  const result = await completeChallenge(String(formData.get('code') ?? ''));
  if (!result.ok) {
    if (result.reason === 'wrong') return { errors: {}, mfa: true, message: 'That code is not right.' };
    return { errors: {}, message: result.reason === 'locked' ? 'Too many wrong codes. Sign in again.' : 'The sign-in expired. Enter your password again.' };
  }
  await signIn(result.user.id);
  await audit(result.user.email, 'user.mfa', 'user', result.user.id, 'second factor passed');
  redirect(safeTarget(next, result.user.role));
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login?next=%2Fadmin%2Fpassword');

  const current = String(formData.get('current_password') ?? '');
  const next = String(formData.get('new_password') ?? '');
  const confirm = String(formData.get('confirm_password') ?? '');

  if (!(await throttle(`password:${user.id}`)).allowed) return { errors: {}, message: 'Too many attempts. Try again later.' };

  const record = await findUserByEmail(user.email);
  if (!record || !await verifyPassword(current, record.password_hash)) {
    return { errors: { current_password: 'That is not the current password.' }, message: 'Password not changed.' };
  }
  const problem = passwordProblem(next);
  if (problem) return { errors: { new_password: problem }, message: 'Password not changed.' };
  if (next !== confirm) return { errors: { confirm_password: 'The two new passwords do not match.' }, message: 'Password not changed.' };
  if (next === current) return { errors: { new_password: 'Choose a password you have not used here.' }, message: 'Password not changed.' };

  await run('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(next), user.id]);
  // Every other session on this account is dropped; the person changing it stays signed in on a fresh token.
  await run('DELETE FROM sessions WHERE user_id = ?', [user.id]);
  const token = await createSession(user.id);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, await sessionCookieOptions());
  await audit(user.email, 'user.password', 'user', user.id, 'changed from the console');
  return { errors: {}, message: 'Password changed. Other devices were signed out.', ok: true };
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = await throttle(await clientKey('register'), 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return { errors: {}, message: 'Too many accounts created from this connection. Try again later.' };
  }

  const parsed = validateRegistration(formData);
  if (!parsed.ok) return { errors: parsed.errors };
  const { name, email, password, phone } = parsed.value;

  const existing = await queryOne<{ id: number }>('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return { errors: { email: 'This email already has an account. Sign in instead.' } };

  const inserted = await run(
    "INSERT INTO users (email, password_hash, name, phone, role, membership_tier) VALUES (?, ?, ?, ?, 'customer', 'none') RETURNING id",
    [email, await hashPassword(password), name, phone],
  );
  await audit(email, 'user.registered', 'user', inserted.lastInsertRowid);
  const token = await createSession(inserted.lastInsertRowid);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, await sessionCookieOptions());
  redirect('/account');
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await destroySessionToken(token);
  store.delete(SESSION_COOKIE);
  redirect('/');
}

export async function bookAppointmentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const normalizedPhone = normalizePhone(String(formData.get('phone') ?? ''));
  const kind = formData.get('kind') === 'consultation' ? 'consultation' : 'fitting';
  const date = String(formData.get('date') ?? '');
  const slot = String(formData.get('slot') ?? '');
  const notes = String(formData.get('notes') ?? '').slice(0, 500);

  const errors: Record<string, string> = {};
  if (name.length < 3) errors.name = 'Enter your name.';
  if (!email.includes('@')) errors.email = 'Enter a valid email.';
  if (!normalizedPhone) errors.phone = 'Enter an Egyptian mobile number.';
  if (!date) errors.date = 'Choose a day.';
  if (!slot) errors.slot = 'Choose a time.';
  const [fabrics, products] = await Promise.all([listFabrics(), listProducts({ limit: 60 })]);
  const parsed = parseBrief(formData, fabrics.map((f) => f.slug), products.map((p) => p.slug), new Date().toISOString().slice(0, 10));
  Object.assign(errors, parsed.errors);
  if (Object.keys(errors).length > 0) return { errors };

  const limit = await throttle(`booking:${email}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) return { errors: {}, message: 'You have requested several appointments. The atelier will call you.' };

  const user = await getCurrentUser();
  try {
    await bookAppointment({ name, email, phone: normalizedPhone as string, kind, date, slot, notes, brief: parsed.brief, userId: user?.id ?? null });
  } catch (error) {
    if (error instanceof AppointmentError) return { errors: {}, message: error.message };
    throw error;
  }
  revalidatePath('/atelier');
  revalidatePath('/admin/appointments');
  return { errors: {}, ok: true, message: 'Appointment requested. The atelier will confirm by phone.' };
}

export async function requestPriveAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const phone = normalizePhone(String(formData.get('phone') ?? ''));
  const city = String(formData.get('city') ?? '').trim();
  const note = String(formData.get('note') ?? '').slice(0, 500);

  const errors: Record<string, string> = {};
  if (name.length < 3) errors.name = 'Enter your name.';
  if (!email.includes('@')) errors.email = 'Enter a valid email.';
  if (!phone) errors.phone = 'Enter an Egyptian mobile number.';
  if (city.length < 2) errors.city = 'Enter your city.';
  if (Object.keys(errors).length > 0) return { errors };

  const limit = await throttle(await clientKey('prive'), 5, 60 * 60 * 1000);
  if (!limit.allowed) return { errors: {}, message: 'You have already asked for membership. The maison will be in touch.' };

  const user = await getCurrentUser();
  const existing = await queryOne<{ id: number }>('SELECT id FROM prive_requests WHERE email = ?', [email]);
  if (!existing) {
    await run('INSERT INTO prive_requests (user_id, name, email, phone, city, note) VALUES (?, ?, ?, ?, ?, ?)', [
      user?.id ?? null, name, email, phone, city, note || null,
    ]);
    await audit(email, 'prive.requested', 'prive_request', email);
  }
  return { errors: {}, ok: true, message: 'Request received. Membership is reviewed by the maison.' };
}

export async function adminUpdateOrderStatusAction(formData: FormData): Promise<void> {
  const staff = await requireCan('orders');
  const orderNumber = String(formData.get('orderNumber') ?? '');
  const status = String(formData.get('status') ?? '') as OrderStatus;
  const order = await queryOne<{ status: OrderStatus }>('SELECT status FROM orders WHERE order_number = ?', [orderNumber]);
  if (order && (await nextStatuses(order.status)).includes(status)) {
    await updateOrderStatus(staff.email, orderNumber, status);
  }
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  redirect('/admin/orders');
}

export async function adminUpdateAppointmentAction(formData: FormData): Promise<void> {
  const staff = await requireCan('appointments');
  const id = Number(formData.get('id'));
  const status = String(formData.get('status') ?? '');
  if (Number.isInteger(id) && ['confirmed', 'completed', 'cancelled'].includes(status)) {
    await updateAppointmentStatus(staff.email, id, status as 'confirmed' | 'completed' | 'cancelled');
  }
  revalidatePath('/admin/appointments');
  redirect('/admin/appointments');
}

export async function adminToggleProductAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog');
  const slug = String(formData.get('slug') ?? '');
  const product = await queryOne<{ id: number; active: number }>('SELECT id, active FROM products WHERE slug = ?', [slug]);
  if (product) {
    await run('UPDATE products SET active = ? WHERE id = ?', [product.active ? 0 : 1, product.id]);
    await audit(staff.email, 'product.toggle', 'product', slug, product.active ? 'archived' : 'published');
  }
  revalidatePath('/admin/products');
  revalidatePath('/collections');
  redirect('/admin/products');
}

export async function adminUpdateStockAction(formData: FormData): Promise<void> {
  const staff = await requireCan('catalog');
  const variantId = Number(formData.get('variantId'));
  const stock = Number(formData.get('stock'));
  if (Number.isInteger(variantId) && Number.isFinite(stock) && stock >= 0) {
    await run('UPDATE variants SET stock = ? WHERE id = ?', [Math.floor(stock), variantId]);
    await audit(staff.email, 'stock.updated', 'variant', variantId, `stock=${Math.floor(stock)}`);
  }
  revalidatePath('/admin/products');
  redirect('/admin/products');
}

/** Stores the WhatsApp number a customer adds on the confirmation page. */
export async function saveOrderPhoneAction(_prev: FormState, form: FormData): Promise<FormState> {
  const limit = await throttle(await clientKey('order-phone'), 10, 15 * 60 * 1000);
  if (!limit.allowed) return { errors: {}, message: 'Too many attempts. Try again in a few minutes.' };

  const orderNumber = String(form.get('order_number') ?? '').trim();
  const phone = normalizePhone(String(form.get('phone') ?? ''));
  if (!phone) {
    return { errors: { phone: 'Enter a number with the country code, for example +20 100 000 0000.' }, message: 'Not saved.' };
  }
  const order = await queryOne<{ id: number }>('SELECT id FROM orders WHERE order_number = ?', [orderNumber]);
  if (!order || !(await canViewOrder(orderNumber))) return { errors: {}, message: 'That order was not found.' };
  await run('UPDATE orders SET phone = ? WHERE id = ?', [phone, order.id]);
  await audit('customer', 'order.phone', 'orders', order.id, 'WhatsApp number added on the confirmation page');
  revalidatePath(`/checkout/success/${orderNumber}`);
  return { ok: true, errors: {}, message: 'Number saved. The WhatsApp button is ready.' };
}

/** Attaches a guest order to the signed-in account: the order number plus the phone written on it. */
export async function claimOrderAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login');
  const orderNumber = String(formData.get('orderNumber') ?? '').trim().toUpperCase();
  const phone = normalizePhone(String(formData.get('phone') ?? ''));
  let outcome = 'failed';
  if (phone && (await throttle(`claim:${user.id}`, 5, 60 * 60 * 1000)).allowed) {
    const order = await queryOne<{ id: number; phone: string; user_id: number | null }>(
      'SELECT id, phone, user_id FROM orders WHERE order_number = ?', [orderNumber],
    );
    if (order && order.user_id === null && normalizePhone(order.phone) === phone) {
      await run('UPDATE orders SET user_id = ? WHERE id = ? AND user_id IS NULL', [user.id, order.id]);
      await audit(user.email, 'order.claimed', 'order', orderNumber);
      outcome = 'ok';
    }
  }
  revalidatePath('/account');
  redirect(`/account?claim=${outcome}`);
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login');
  const name = String(formData.get('name') ?? '').trim().slice(0, 120);
  const raw = String(formData.get('phone') ?? '').trim();
  const phone = raw ? normalizePhone(raw) : null;
  const ok = name.length >= 3 && (!raw || phone !== null);
  if (ok) {
    await updateProfile(user.id, name, phone);
    await audit(user.email, 'user.profile', 'user', user.id);
  }
  revalidatePath('/account');
  redirect(`/account?tab=security&saved=${ok ? '1' : '0'}`);
}

/** Ends every session on this account except the one in this browser. */
export async function signOutOthersAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login');
  await run('DELETE FROM sessions WHERE user_id = ?', [user.id]);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSession(user.id), await sessionCookieOptions());
  await audit(user.email, 'user.sessions', 'user', user.id, 'signed out other devices');
  redirect('/account?tab=security&saved=1');
}
