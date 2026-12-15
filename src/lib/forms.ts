export interface FormState {
  errors: Record<string, string>;
  message?: string;
  ok?: boolean;
  /** The password was right and a code from the authenticator is the next step. */
  mfa?: boolean;
  /** Recovery codes, shown once when the second factor is switched on. */
  codes?: string[];
}

export const emptyFormState: FormState = { errors: {} };
