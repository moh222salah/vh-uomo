'use client';

import { useActionState } from 'react';
import { changePasswordAction } from '@/app/actions';
import { SubmitButton } from './SubmitButton';
import { emptyFormState } from '@/lib/forms';

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, emptyFormState);
  return (
    <form action={formAction} className="max-w-md space-y-4">
      {state.message ? (
        <p role="status" aria-live="polite" className={`border p-3 text-sm ${state.ok ? 'border-stone bg-stone/30 text-ink/70' : 'border-clay/30 bg-clay/5 text-clay'}`}>
          {state.message}
        </p>
      ) : null}
      <div>
        <label className="label" htmlFor="current_password">Current password</label>
        <input id="current_password" name="current_password" type="password" className="field" required autoComplete="current-password" />
        {state.errors.current_password ? <p className="error">{state.errors.current_password}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="new_password">New password</label>
        <input id="new_password" name="new_password" type="password" className="field" required autoComplete="new-password" />
        {state.errors.new_password ? <p className="error">{state.errors.new_password}</p> : null}
      </div>
      <div>
        <label className="label" htmlFor="confirm_password">Repeat the new password</label>
        <input id="confirm_password" name="confirm_password" type="password" className="field" required autoComplete="new-password" />
        {state.errors.confirm_password ? <p className="error">{state.errors.confirm_password}</p> : null}
      </div>
      <SubmitButton pendingLabel="…">Change password</SubmitButton>
    </form>
  );
}
