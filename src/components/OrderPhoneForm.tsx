'use client';

import { useActionState } from 'react';
import { saveOrderPhoneAction } from '@/app/actions';
import { emptyFormState } from '@/lib/forms';
import type { Locale } from '@/lib/types';

export default function OrderPhoneForm({ orderNumber, locale }: { orderNumber: string; locale: Locale }) {
  const [state, action] = useActionState(saveOrderPhoneAction, emptyFormState);
  const ar = locale === 'ar';
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="order_number" value={orderNumber} />
      <label className="label" htmlFor="phone">
        {ar ? 'رقم واتساب للتأكيد' : 'WhatsApp number for the confirmation'}
      </label>
      <div className="flex flex-wrap gap-3">
        <input id="phone" name="phone" type="tel" dir="ltr" required placeholder="+20 100 000 0000" className="field max-w-xs" />
        <button className="btn btn-ghost">{ar ? 'احفظ الرقم' : 'Save the number'}</button>
      </div>
      {state.message ? (
        <p role="status" aria-live="polite" className={`text-xs ${state.ok ? 'text-brass' : 'text-clay'}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
