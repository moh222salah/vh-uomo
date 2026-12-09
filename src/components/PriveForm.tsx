'use client';

import { useActionState } from 'react';
import { requestPriveAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';
import { t } from '@/lib/strings';
import type { Locale } from '@/lib/types';

export default function PriveForm({ locale }: { locale: Locale }) {
  const [state, formAction] = useActionState(requestPriveAction, emptyFormState);
  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <p role="status" aria-live="polite" className={`border p-3 text-sm ${state.ok ? 'border-brass/40 bg-brass/5 text-brass' : 'border-clay/30 bg-clay/5 text-clay'}`}>
          {state.message}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">{t(locale, 'common.name')}</label>
          <input id="name" name="name" className="field" required />
          {state.errors.name ? <p className="error">{state.errors.name}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="phone">{t(locale, 'common.phone')}</label>
          <input id="phone" name="phone" className="field" placeholder="01012345678" required />
          {state.errors.phone ? <p className="error">{state.errors.phone}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="email">{t(locale, 'common.email')}</label>
          <input id="email" name="email" type="email" className="field" required />
          {state.errors.email ? <p className="error">{state.errors.email}</p> : null}
        </div>
        <div>
          <label className="label" htmlFor="city">{t(locale, 'common.city')}</label>
          <input id="city" name="city" className="field" required />
          {state.errors.city ? <p className="error">{state.errors.city}</p> : null}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="note">{t(locale, 'common.notes')}</label>
        <textarea id="note" name="note" rows={2} className="field" />
      </div>
      <SubmitButton pendingLabel="…">{t(locale, 'prive.request')}</SubmitButton>
    </form>
  );
}
