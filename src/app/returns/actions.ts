'use server';

import { revalidatePath } from 'next/cache';
import { requireCan } from '@/lib/auth';
import { getLocale } from '@/lib/i18n';
import type { FormState } from '@/lib/forms';
import { RETURNS_COPY } from '@/lib/returns-copy';
import {
  formatStamp, lookupReturnRequest, requestReturn, RETURN_STATUSES, updateReturnStatus,
  type ReturnStatus,
} from '@/lib/returns';

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '');
}

/**
 * Wraps a Latin reference in Unicode isolates, so an Arabic sentence does not
 * reorder "RET-20261210-AB12" around its own hyphens when it is rendered.
 */
function isolate(value: string): string {
  return `\u2066${value}\u2069`;
}

/** Files a return or exchange request. Nothing is approved, collected or refunded here. */
export async function submitReturnRequestAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = await getLocale();
  const copy = RETURNS_COPY[locale];

  const outcome = await requestReturn({
    orderNumber: text(formData, 'orderNumber'),
    phone: text(formData, 'phone'),
    kind: text(formData, 'kind'),
    reason: text(formData, 'reason'),
    items: text(formData, 'items'),
    note: text(formData, 'note'),
  });

  if (outcome.ok) {
    const template = outcome.withinWindow ? copy.messages.ok : copy.messages.okOutsideWindow;
    return { errors: {}, ok: true, message: template.replace('{ref}', isolate(outcome.reference)) };
  }

  const errors: Record<string, string> = {};
  if (outcome.code === 'invalid_order') errors.orderNumber = copy.messages.invalidOrder;
  if (outcome.code === 'invalid_phone') errors.phone = copy.messages.invalidPhone;

  const messages: Partial<Record<typeof outcome.code, string>> = {
    order_not_found: copy.messages.orderNotFound,
    phone_mismatch: copy.messages.phoneMismatch,
    rate_limited: copy.messages.rateLimited,
    failed: copy.messages.failed,
  };
  if (outcome.code === 'duplicate') {
    messages.duplicate = copy.messages.duplicate.replace('{ref}', isolate(outcome.reference ?? ''));
  }

  return { errors, ok: false, message: messages[outcome.code] ?? copy.messages.failed };
}

/** Shows the status that is recorded for a request, to the customer who filed it. */
export async function lookupReturnRequestAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = await getLocale();
  const copy = RETURNS_COPY[locale];

  const result = await lookupReturnRequest(text(formData, 'orderNumber'), text(formData, 'phone'));

  if (!result.ok) {
    const errors: Record<string, string> = {};
    if (result.code === 'invalid_order') errors.orderNumber = copy.messages.invalidOrder;
    if (result.code === 'invalid_phone') errors.phone = copy.messages.invalidPhone;
    const messages: Partial<Record<typeof result.code, string>> = {
      order_not_found: copy.messages.orderNotFound,
      phone_mismatch: copy.messages.phoneMismatch,
      failed: copy.messages.failed,
    };
    return { errors, ok: false, message: messages[result.code] ?? copy.messages.failed };
  }

  if (!result.request) return { errors: {}, ok: false, message: copy.messages.noRequest };

  const status = copy.statuses[result.request.status];
  const date = formatStamp(result.request.created_at, locale);
  return {
    errors: {},
    ok: true,
    message: copy.messages.lookupStatus
      .replace('{order}', isolate(result.request.order_number))
      .replace('{label}', status.label)
      .replace('{meaning}', status.meaning)
      .replace('{date}', date),
  };
}

/** Staff only: move a request to its next status. The flow refuses jumps it does not allow. */
export async function adminSetReturnStatusAction(formData: FormData): Promise<void> {
  const staff = await requireCan('returns', '/admin/returns');
  const id = Number(formData.get('id'));
  const status = String(formData.get('status') ?? '') as ReturnStatus;
  const allowed = (RETURN_STATUSES as readonly string[]).includes(status);
  if (Number.isInteger(id) && id > 0 && allowed) {
    await updateReturnStatus(id, status, staff.email);
  }
  revalidatePath('/admin/returns');
}
