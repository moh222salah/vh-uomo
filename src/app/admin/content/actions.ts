'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireCan } from '@/lib/auth';
import { advance, reject, restore, saveDraft, unpublish, type Outcome } from '@/lib/content';

const field = (form: FormData, name: string) => String(form.get(name) ?? '');

function done(key: string, outcome: Outcome): never {
  revalidatePath('/', 'layout');
  revalidatePath('/admin/content');
  redirect(`/admin/content/${encodeURIComponent(key)}?${outcome === 'ok' ? 'saved=1' : `error=${outcome}`}`);
}

export async function saveDraftAction(form: FormData): Promise<void> {
  const staff = await requireCan('content');
  const key = field(form, 'key');
  done(key, await saveDraft(staff.email, key, field(form, 'valueEn'), field(form, 'valueAr')));
}

/** Writers send for review; only a reviewer (publish permission) approves, rejects or publishes. */
export async function workflowAction(form: FormData): Promise<void> {
  const key = field(form, 'key');
  const step = field(form, 'step');
  if (step === 'submit') {
    const staff = await requireCan('content');
    done(key, await advance(staff.email, key, 'submit'));
  }
  const staff = await requireCan('publish');
  if (step === 'approve' || step === 'publish') done(key, await advance(staff.email, key, step));
  if (step === 'unpublish') done(key, await unpublish(staff.email, key));
  if (step === 'reject') done(key, await reject(staff.email, key));
  done(key, 'invalid');
}

export async function restoreAction(form: FormData): Promise<void> {
  const staff = await requireCan('content');
  const key = field(form, 'key');
  done(key, await restore(staff.email, key, Number(form.get('revision'))));
}
