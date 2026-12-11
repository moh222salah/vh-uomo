'use client';

import { useActionState, useState } from 'react';
import { bookAppointmentAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';
import { t } from '@/lib/strings';
import type { Locale } from '@/lib/types';

export default function AppointmentForm({
  locale,
  dates,
  availability,
  defaults,
}: {
  locale: Locale;
  dates: string[];
  availability: Record<string, Array<{ slot: string; remaining: number }>>;
  defaults: { name: string; email: string; phone: string };
}) {
  const [state, formAction] = useActionState(bookAppointmentAction, emptyFormState);
  const [date, setDate] = useState(dates[0] ?? '');
  const slots = availability[date] ?? [];

  return (
    <form action={formAction} className="space-y-5">
      {state.message ? (
        <p role="status" aria-live="polite" className={`border p-3 text-sm ${state.ok ? 'border-brass/40 bg-brass/5 text-brass' : 'border-clay/30 bg-clay/5 text-clay'}`}>
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">{t(locale, 'common.name')}</label>
          <input id="name" name="name" className="field" defaultValue={defaults.name} required aria-invalid={state.errors.name ? true : undefined} aria-describedby={state.errors.name ? 'atelier-error-name' : undefined} />
          {state.errors.name ? <p className="error" id="atelier-error-name" role="alert">{state.errors.name}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="phone">{t(locale, 'common.phone')}</label>
          <input id="phone" name="phone" className="field" defaultValue={defaults.phone} placeholder="01012345678" required aria-invalid={state.errors.phone ? true : undefined} aria-describedby={state.errors.phone ? 'atelier-error-phone' : undefined} />
          {state.errors.phone ? <p className="error" id="atelier-error-phone" role="alert">{state.errors.phone}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="email">{t(locale, 'common.email')}</label>
          <input id="email" name="email" type="email" className="field" defaultValue={defaults.email} required aria-invalid={state.errors.email ? true : undefined} aria-describedby={state.errors.email ? 'atelier-error-email' : undefined} />
          {state.errors.email ? <p className="error" id="atelier-error-email" role="alert">{state.errors.email}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="kind">{t(locale, 'atelier.kind')}</label>
          <select id="kind" name="kind" className="field" defaultValue="fitting">
            <option value="fitting">{t(locale, 'atelier.fitting')}</option>
            <option value="consultation">{t(locale, 'atelier.consultation')}</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="date">{t(locale, 'atelier.date')}</label>
          <select
            id="date"
            name="date"
            className="field"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-invalid={state.errors.date ? true : undefined}
            aria-describedby={state.errors.date ? 'atelier-error-date' : undefined}
          >
            {dates.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          {state.errors.date ? <p className="error" id="atelier-error-date" role="alert">{state.errors.date}</p> : null}
        </div>
      </div>

      <div>
        <div className="label">{t(locale, 'atelier.slot')}</div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((slot) => (
            <label
              key={slot.slot}
              className={`cursor-pointer border px-2 py-2 text-center text-xs tracking-widest ${
                slot.remaining === 0 ? 'cursor-not-allowed border-stone/60 text-ink/30' : 'border-stone has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-ivory'
              }`}
            >
              <input type="radio" name="slot" value={slot.slot} className="sr-only" disabled={slot.remaining === 0} required />
              {slot.slot}
            </label>
          ))}
        </div>
        {state.errors.slot ? <p className="error" id="atelier-error-slot" role="alert">{state.errors.slot}</p> : null}
      </div>

      <div>
        <label className="label" htmlFor="notes">{t(locale, 'common.notes')}</label>
        <textarea id="notes" name="notes" rows={2} className="field" />
      </div>

      <SubmitButton pendingLabel="…">{t(locale, 'atelier.book')}</SubmitButton>
    </form>
  );
}
