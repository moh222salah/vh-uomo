'use client';

import { useActionState } from 'react';
import { disableMfaAction, enableMfaAction } from '@/app/admin/security/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';

export function EnableMfaForm({ ar }: { ar: boolean }) {
  const [state, formAction] = useActionState(enableMfaAction, emptyFormState);
  return (
    <form action={formAction} className="mt-4 max-w-sm space-y-4">
      {state.message ? <p role="status" aria-live="polite" className={`rounded-xl border p-3 text-sm ${state.ok ? 'border-stone text-ink/70' : 'border-clay/30 text-clay'}`}>{state.message}</p> : null}
      {state.codes ? <ul dir="ltr" className="portal-card grid grid-cols-2 gap-2 font-mono text-sm">{state.codes.map((code) => <li key={code}>{code}</li>)}</ul> : null}
      {state.ok ? null : (
        <>
          <div>
            <label className="label" htmlFor="code">{ar ? 'رمز التطبيق للتأكيد' : 'Code from the app'}</label>
            <input id="code" name="code" className="field" dir="ltr" inputMode="numeric" autoComplete="one-time-code" required />
            {state.errors.code ? <p className="error">{state.errors.code}</p> : null}
          </div>
          <SubmitButton pendingLabel="…">{ar ? 'تفعيل' : 'Turn on'}</SubmitButton>
        </>
      )}
    </form>
  );
}

export function DisableMfaForm({ ar }: { ar: boolean }) {
  const [state, formAction] = useActionState(disableMfaAction, emptyFormState);
  return (
    <form action={formAction} className="mt-4 max-w-sm space-y-4">
      {state.message ? <p role="status" aria-live="polite" className={`rounded-xl border p-3 text-sm ${state.ok ? 'border-stone text-ink/70' : 'border-clay/30 text-clay'}`}>{state.message}</p> : null}
      <div>
        <label className="label" htmlFor="password">{ar ? 'كلمة المرور' : 'Password'}</label>
        <input id="password" name="password" type="password" className="field" required autoComplete="current-password" />
        {state.errors.password ? <p className="error">{state.errors.password}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="code">{ar ? 'رمز التطبيق' : 'Code from the app'}</label>
        <input id="code" name="code" className="field" dir="ltr" inputMode="numeric" autoComplete="one-time-code" required />
        {state.errors.code ? <p className="error">{state.errors.code}</p> : null}
      </div>
      <SubmitButton pendingLabel="…">{ar ? 'إيقاف التحقق بخطوتين' : 'Turn off'}</SubmitButton>
    </form>
  );
}
