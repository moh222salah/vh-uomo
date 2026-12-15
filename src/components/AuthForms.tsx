'use client';

import { useActionState } from 'react';
import { loginAction, mfaLoginAction, registerAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';
import { t } from '@/lib/strings';
import type { Locale } from '@/lib/types';

export function LoginForm({ locale, next }: { locale: Locale; next: string }) {
  const [state, formAction] = useActionState(loginAction, emptyFormState);
  if (state.mfa) return <MfaStep locale={locale} next={next} />;
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.message ? <p role="status" aria-live="polite" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p> : null}
      <div>
        <label className="label" htmlFor="email">{t(locale, 'common.email')}</label>
        <input id="email" name="email" type="email" className="field" required autoComplete="email" />
        {state.errors.email ? <p className="error">{state.errors.email}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="password">{t(locale, 'common.password')}</label>
        <input id="password" name="password" type="password" className="field" required autoComplete="current-password" />
        {state.errors.password ? <p className="error">{state.errors.password}</p> : null}
      </div>
      <SubmitButton pendingLabel="…">{t(locale, 'account.login')}</SubmitButton>
    </form>
  );
}

function MfaStep({ locale, next }: { locale: Locale; next: string }) {
  const [state, formAction] = useActionState(mfaLoginAction, { errors: {}, mfa: true });
  const ar = locale === 'ar';
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.message ? <p role="status" aria-live="polite" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p> : null}
      <p className="text-sm text-ink/60">{ar ? 'أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة، أو أحد رموز الاسترداد.' : 'Enter the 6-digit code from your authenticator app, or a recovery code.'}</p>
      <div>
        <label className="label" htmlFor="code">{ar ? 'رمز التحقق' : 'Verification code'}</label>
        <input id="code" name="code" className="field" dir="ltr" inputMode="numeric" autoComplete="one-time-code" autoFocus required />
      </div>
      <SubmitButton pendingLabel="…">{ar ? 'تأكيد' : 'Confirm'}</SubmitButton>
    </form>
  );
}

export function RegisterForm({ locale }: { locale: Locale }) {
  const [state, formAction] = useActionState(registerAction, emptyFormState);
  return (
    <form action={formAction} className="space-y-4">
      {state.message ? <p role="status" aria-live="polite" className="border border-clay/30 bg-clay/5 p-3 text-sm text-clay">{state.message}</p> : null}
      <div>
        <label className="label" htmlFor="name">{t(locale, 'common.name')}</label>
        <input id="name" name="name" className="field" required minLength={3} autoComplete="name" />
        {state.errors.name ? <p className="error">{state.errors.name}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="email">{t(locale, 'common.email')}</label>
        <input id="email" name="email" type="email" className="field" required autoComplete="email" />
        {state.errors.email ? <p className="error">{state.errors.email}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="phone">{t(locale, 'common.phone')}</label>
        <input id="phone" name="phone" className="field" inputMode="tel" placeholder="01012345678" autoComplete="tel" />
        {state.errors.phone ? <p className="error">{state.errors.phone}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="password">{t(locale, 'common.password')}</label>
        <input id="password" name="password" type="password" className="field" required minLength={10} autoComplete="new-password" />
        {state.errors.password ? <p className="error">{state.errors.password}</p> : null}
      </div>
      <SubmitButton pendingLabel="…">{t(locale, 'account.register')}</SubmitButton>
    </form>
  );
}
