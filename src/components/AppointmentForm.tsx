'use client';

import { useActionState, useState } from 'react';
import { bookAppointmentAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';
import { t } from '@/lib/strings';
import {
  BREASTING, COLOURS, FITS, GARMENTS, HEMS, JACKET_GARMENTS, LAPELS, MAKES, OCCASIONS, PATTERNS, SIZES,
  TROUSERS, TROUSER_GARMENTS, VENTS, type Option,
} from '@/lib/fitting-brief';
import type { Locale } from '@/lib/types';

export default function AppointmentForm({
  locale,
  dates,
  availability,
  defaults,
  fabrics,
  product,
}: {
  locale: Locale;
  dates: string[];
  availability: Record<string, Array<{ slot: string; remaining: number }>>;
  defaults: { name: string; email: string; phone: string };
  fabrics: Array<{ slug: string; name: string }>;
  product: { slug: string; name: string } | null;
}) {
  const [state, formAction] = useActionState(bookAppointmentAction, emptyFormState);
  const [date, setDate] = useState(dates[0] ?? '');
  const slots = availability[date] ?? [];
  const [garment, setGarment] = useState('');
  const ar = locale === 'ar';
  const say = (en: string, arabic: string) => (ar ? arabic : en);
  const showJacket = JACKET_GARMENTS.includes(garment);
  const showTrousers = TROUSER_GARMENTS.includes(garment);
  const options = (list: Option[]) => list.map((o) => <option key={o.value} value={o.value}>{o.label[locale]}</option>);
  const fieldError = (key: string) => (state.errors[key] ? <p className="error" id={`atelier-error-${key}`} role="alert">{state.errors[key]}</p> : null);
  const describe = (key: string) => (state.errors[key] ? `atelier-error-${key}` : undefined);
  const choice = (name: string, list: Option[], label: string) => (
    <div className="brief-chips" role="radiogroup" aria-label={label}>
      {list.map((o) => (
        <label key={o.value} className="brief-chip">
          <input type="radio" name={name} value={o.value} className="sr-only" />
          <span>{o.label[locale]}</span>
        </label>
      ))}
    </div>
  );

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
      </div>

      <fieldset className="brief-group">
        <legend className="label">{say('The piece', 'القطعة')}</legend>
        {product ? (
          <p className="brief-ref">
            <input type="hidden" name="product" value={product.slug} />
            {say('Referring to', 'بخصوص')} <b>{product.name}</b>
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="garment">{say('What are we making', 'ماذا نفصّل')}</label>
            <select id="garment" name="garment" className="field" value={garment} onChange={(event) => setGarment(event.target.value)} aria-describedby={describe('garment')}>
              <option value="">{say('Choose', 'اختر')}</option>
              {options(GARMENTS)}
            </select>
            {fieldError('garment')}
          </div>
          <div>
            <label className="label" htmlFor="make">{say('How', 'الطريقة')}</label>
            <select id="make" name="make" className="field" defaultValue="" aria-describedby={describe('make')}>
              <option value="">{say('Choose', 'اختر')}</option>
              {options(MAKES)}
            </select>
            {fieldError('make')}
          </div>
          <div>
            <label className="label" htmlFor="occasion">{say('Occasion', 'المناسبة')}</label>
            <select id="occasion" name="occasion" className="field" defaultValue="" aria-describedby={describe('occasion')}>
              <option value="">{say('Choose', 'اختر')}</option>
              {options(OCCASIONS)}
            </select>
            {fieldError('occasion')}
          </div>
          <div>
            <label className="label" htmlFor="needed_by">{say('Needed by', 'مطلوبة قبل')}</label>
            <input id="needed_by" name="needed_by" type="date" className="field" aria-invalid={state.errors.needed_by ? true : undefined} aria-describedby={describe('needed_by')} />
            {fieldError('needed_by')}
          </div>
        </div>
      </fieldset>

      <fieldset className="brief-group">
        <legend className="label">{say('Cloth and colour', 'القماش واللون')}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="fabric">{say('Cloth', 'القماش')}</label>
            <select id="fabric" name="fabric" className="field" defaultValue="" aria-describedby={describe('fabric')}>
              <option value="">{say('Advise me', 'أريد المشورة')}</option>
              {fabrics.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}
            </select>
            {fieldError('fabric')}
          </div>
          <div>
            <label className="label" htmlFor="pattern">{say('Pattern', 'النقشة')}</label>
            <select id="pattern" name="pattern" className="field" defaultValue="" aria-describedby={describe('pattern')}>
              <option value="">{say('No preference', 'بدون تفضيل')}</option>
              {options(PATTERNS)}
            </select>
            {fieldError('pattern')}
          </div>
        </div>
        <div className="mt-4">
          <div className="label">{say('Colour', 'اللون')}</div>
          <div className="brief-swatches" role="radiogroup" aria-label={say('Colour', 'اللون')}>
            {COLOURS.map((c) => (
              <label key={c.value} className="brief-swatch">
                <input type="radio" name="colour" value={c.value} className="sr-only" />
                <i style={c.hex ? { background: c.hex } : undefined} aria-hidden />
                <span>{c.label[locale]}</span>
              </label>
            ))}
          </div>
          {fieldError('colour')}
        </div>
      </fieldset>

      <fieldset className="brief-group">
        <legend className="label">{say('Size and fit', 'المقاس والقصّة')}</legend>
        <div>
          <div className="label">{say('Usual size (EU)', 'مقاسك المعتاد (أوروبي)')}</div>
          {choice('size', SIZES, say('Usual size', 'المقاس المعتاد'))}
          {fieldError('size')}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="height_cm">{say('Height (cm)', 'الطول (سم)')}</label>
            <input id="height_cm" name="height_cm" type="number" inputMode="numeric" min={140} max={220} className="field" aria-invalid={state.errors.height_cm ? true : undefined} aria-describedby={describe('height_cm')} />
            {fieldError('height_cm')}
          </div>
          <div>
            <label className="label" htmlFor="weight_kg">{say('Weight (kg)', 'الوزن (كجم)')}</label>
            <input id="weight_kg" name="weight_kg" type="number" inputMode="numeric" min={40} max={200} className="field" aria-invalid={state.errors.weight_kg ? true : undefined} aria-describedby={describe('weight_kg')} />
            {fieldError('weight_kg')}
          </div>
        </div>
        <div className="mt-4">
          <div className="label">{say('Fit', 'القصّة')}</div>
          {choice('fit', FITS, say('Fit', 'القصّة'))}
          {fieldError('fit')}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink/55">{say('Approximate is fine. The atelier takes your exact measurements at the fitting.', 'التقدير يكفي. الأتيليه يأخذ مقاساتك الدقيقة في الموعد.')}</p>
      </fieldset>

      {showJacket || showTrousers ? (
        <fieldset className="brief-group">
          <legend className="label">{say('Cut details', 'تفاصيل التفصيل')}</legend>
          {showJacket ? (
            <div className="space-y-4">
              <div><div className="label">{say('Jacket front', 'واجهة الجاكيت')}</div>{choice('breasting', BREASTING, say('Jacket front', 'واجهة الجاكيت'))}{fieldError('breasting')}</div>
              <div><div className="label">{say('Lapel', 'الياقة')}</div>{choice('lapel', LAPELS, say('Lapel', 'الياقة'))}{fieldError('lapel')}</div>
              <div><div className="label">{say('Back vents', 'فتحات الخلف')}</div>{choice('vents', VENTS, say('Back vents', 'فتحات الخلف'))}{fieldError('vents')}</div>
            </div>
          ) : null}
          {showTrousers ? (
            <div className={`space-y-4 ${showJacket ? 'mt-4' : ''}`}>
              <div><div className="label">{say('Trousers', 'البنطلون')}</div>{choice('trousers', TROUSERS, say('Trousers', 'البنطلون'))}{fieldError('trousers')}</div>
              <div><div className="label">{say('Hem', 'الذيل')}</div>{choice('hem', HEMS, say('Hem', 'الذيل'))}{fieldError('hem')}</div>
            </div>
          ) : null}
          <div className="mt-4">
            <label className="label" htmlFor="monogram">{say('Monogram or initials', 'حروف التطريز')}</label>
            <input id="monogram" name="monogram" maxLength={24} className="field" aria-describedby={describe('monogram')} />
            {fieldError('monogram')}
          </div>
        </fieldset>
      ) : null}

      <div className="label brief-title">{say('Appointment', 'الموعد')}</div>
      <div className="grid gap-4 sm:grid-cols-2">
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
