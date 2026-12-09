export interface FormState {
  errors: Record<string, string>;
  message?: string;
  ok?: boolean;
}

export const emptyFormState: FormState = { errors: {} };
