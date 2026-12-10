'use client';

import { useActionState } from 'react';
import { lookupReturnRequestAction, submitReturnRequestAction } from '@/app/returns/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState, type FormState } from '@/lib/forms';
import { RETURNS_COPY } from '@/lib/returns-copy';
import type { Locale } from '@/lib/types';

function Feedback({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      aria-live="polite"
      className={`border p-3 text-sm leading-relaxed whitespace-pre-line ${
        state.ok ? 'border-jade/40 bg-jade/5 text-jade' : 'border-clay/30 bg-clay/5 text-clay'
      }`}
    >
      {state.message}
    </p>
  );
}

/**
 * The customer's return or exchange request. The action stores the request and
 * returns a reference; it approves nothing and moves no money.
 */
export function ReturnRequestForm({ locale }: { locale: Locale }) {
  const copy = RETURNS_COPY[locale];
  const [state, formAction] = useActionState(submitReturnRequestAction, emptyFormState);
  const kinds = Object.entries(copy.kinds) as Array<[string, string]>;
  const reasons = Object.entries(copy.reasons) as Array<[string, string]>;

  return (
    <form action={formAction} className="space-y-4">
      <Feedback state={state} />

      <div>
        <label className="label" htmlFor="return-order">
          {copy.form.orderNumber}
        </label>
        <input
          id="return-order"
          name="orderNumber"
          className="field"
          dir="ltr"
          placeholder="VH-20261209-A1B2"
          autoComplete="off"
          required
        />
        <p className="mt-1 text-[11px] text-ink/45">{copy.form.orderNumberHint}</p>
        {state.errors.orderNumber ? <p className="error">{state.errors.orderNumber}</p> : null}
      </div>

      <div>
        <label className="label" htmlFor="return-phone">
          {copy.form.phone}
        </label>
        <input
          id="return-phone"
          name="phone"
          type="tel"
          className="field"
          dir="ltr"
          inputMode="tel"
          placeholder="01012345678"
          autoComplete="tel"
          required
        />
        <p className="mt-1 text-[11px] text-ink/45">{copy.form.phoneHint}</p>
        {state.errors.phone ? <p className="error">{state.errors.phone}</p> : null}
      </div>

      <fieldset>
        <legend className="label">{copy.form.kind}</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {kinds.map(([value, label], index) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 border border-stone px-3 py-2 text-sm has-[:checked]:border-brass has-[:checked]:text-brass"
            >
              <input type="radio" name="kind" value={value} defaultChecked={index === 0} className="accent-brass" />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="return-reason">
          {copy.form.reason}
        </label>
        <select id="return-reason" name="reason" className="field" required>
          {reasons.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="return-items">
          {copy.form.items}
        </label>
        <input id="return-items" name="items" className="field" placeholder={copy.form.itemsHint} />
      </div>

      <div>
        <label className="label" htmlFor="return-note">
          {copy.form.note}
        </label>
        <textarea id="return-note" name="note" rows={3} className="field" placeholder={copy.form.noteHint} />
      </div>

      <SubmitButton pendingLabel="…">{copy.form.submit}</SubmitButton>
    </form>
  );
}

/** Looks up the recorded status of a request the customer already filed. */
export function ReturnLookupForm({ locale }: { locale: Locale }) {
  const copy = RETURNS_COPY[locale];
  const [state, formAction] = useActionState(lookupReturnRequestAction, emptyFormState);

  return (
    <form action={formAction} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label className="label" htmlFor="lookup-order">
          {copy.form.orderNumber}
        </label>
        <input id="lookup-order" name="orderNumber" className="field" dir="ltr" placeholder="VH-20261209-A1B2" required />
      </div>
      <div>
        <label className="label" htmlFor="lookup-phone">
          {copy.form.phone}
        </label>
        <input id="lookup-phone" name="phone" type="tel" className="field" dir="ltr" inputMode="tel" placeholder="01012345678" required />
      </div>
      <SubmitButton className="btn btn-ghost" pendingLabel="…">
        {copy.lookupSubmit}
      </SubmitButton>
    </form>
  );
}
