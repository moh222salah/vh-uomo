'use client';

import { useActionState } from 'react';
import { checkoutAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';
import { t } from '@/lib/strings';
import type { Locale } from '@/lib/types';

const GOVERNORATES = [
  'Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Dakahlia', 'Sharqia', 'Gharbia', 'Menoufia', 'Beheira',
  'Kafr El Sheikh', 'Damietta', 'Port Said', 'Ismailia', 'Suez', 'Fayoum', 'Beni Suef', 'Minya',
  'Asyut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Red Sea', 'New Valley', 'Matrouh', 'North Sinai', 'South Sinai',
];

export default function CheckoutForm({ locale, email, name, phone }: { locale: Locale; email: string; name: string; phone: string }) {
  const [state, formAction] = useActionState(checkoutAction, emptyFormState);

  return (
    <form id="checkout-form" action={formAction} className="space-y-6">
      {state.message ? (
        <p role="status" aria-live="polite" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p>
      ) : null}

      <fieldset className="space-y-4">
        <legend className="eyebrow mb-2">{t(locale, 'checkout.delivery')}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">{t(locale, 'common.name')}</label>
            <input id="name" name="name" defaultValue={name} className="field" required minLength={3} />
            {state.errors.name ? <p className="error">{state.errors.name}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="phone">{t(locale, 'common.phone')}</label>
            <input id="phone" name="phone" defaultValue={phone} className="field" inputMode="tel" placeholder="01012345678" required />
            {state.errors.phone ? <p className="error">{state.errors.phone}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="email">{t(locale, 'common.email')}</label>
            <input id="email" name="email" type="email" defaultValue={email} className="field" required />
            {state.errors.email ? <p className="error">{state.errors.email}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="line1">{t(locale, 'common.address')}</label>
            <input id="line1" name="line1" className="field" required minLength={6} />
            {state.errors.line1 ? <p className="error">{state.errors.line1}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="line2">{t(locale, 'common.address2')}</label>
            <input id="line2" name="line2" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="city">{t(locale, 'common.city')}</label>
            <input id="city" name="city" className="field" required />
            {state.errors.city ? <p className="error">{state.errors.city}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="governorate">{t(locale, 'common.governorate')}</label>
            <select id="governorate" name="governorate" className="field" defaultValue="Cairo">
              {GOVERNORATES.map((governorate) => (
                <option key={governorate} value={governorate}>{governorate}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="notes">{t(locale, 'common.notes')}</label>
            <textarea id="notes" name="notes" rows={3} className="field" />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="eyebrow mb-2">{t(locale, 'checkout.payment')}</legend>
        {[
          ['cod', t(locale, 'checkout.cod')],
          ['bank_transfer', t(locale, 'checkout.bank')],
          ['atelier', t(locale, 'checkout.atelier')],
        ].map(([value, label], index) => (
          <label key={value} className="flex items-center gap-3 border border-stone bg-white/60 px-4 py-3 text-sm">
            <input type="radio" name="paymentMethod" value={value} defaultChecked={index === 0} required />
            {label}
          </label>
        ))}
        {state.errors.paymentMethod ? <p className="error">{state.errors.paymentMethod}</p> : null}
      </fieldset>

      <SubmitButton pendingLabel="…">{t(locale, 'checkout.place')}</SubmitButton>
    </form>
  );
}
