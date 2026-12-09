export type Errors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

/** Normalises an Egyptian mobile number to +20XXXXXXXXXX, or returns null. */
export function normalizePhone(value: string): string | null {
  const digits = value.replace(/[^\d+]/g, '');
  const withoutPlus = digits.replace(/^\+/, '');
  let local: string | null = null;
  if (/^20\d{10}$/.test(withoutPlus)) local = withoutPlus.slice(2);
  else if (/^0\d{10}$/.test(withoutPlus)) local = withoutPlus.slice(1);
  else if (/^1\d{9}$/.test(withoutPlus)) local = withoutPlus;
  if (!local) return null;
  if (!/^1[0125]/.test(local)) return null;
  return `+20${local}`;
}

export function required(value: FormDataEntryValue | null | undefined, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export interface CheckoutInput {
  email: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  governorate: string;
  notes: string;
  paymentMethod: 'cod' | 'bank_transfer' | 'atelier';
}

export function validateCheckout(form: FormData): { ok: true; value: CheckoutInput } | { ok: false; errors: Errors } {
  const errors: Errors = {};
  const email = required(form.get('email'), 160);
  const name = required(form.get('name'), 120);
  const phoneRaw = required(form.get('phone'), 30);
  const line1 = required(form.get('line1'), 200);
  const city = required(form.get('city'), 80);
  const governorate = required(form.get('governorate'), 80);
  const payment = required(form.get('paymentMethod'), 20);

  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (name.length < 3) errors.name = 'Enter the full name for delivery.';
  const phone = normalizePhone(phoneRaw);
  if (!phone) errors.phone = 'Enter an Egyptian mobile number, for example 01012345678.';
  if (line1.length < 6) errors.line1 = 'Enter the street address.';
  if (city.length < 2) errors.city = 'Enter the city or district.';
  if (governorate.length < 2) errors.governorate = 'Choose the governorate.';
  if (!['cod', 'bank_transfer', 'atelier'].includes(payment)) errors.paymentMethod = 'Choose a payment method.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      email: email.toLowerCase(),
      name,
      phone: phone as string,
      line1,
      line2: required(form.get('line2'), 200),
      city,
      governorate,
      notes: required(form.get('notes'), 500),
      paymentMethod: payment as CheckoutInput['paymentMethod'],
    },
  };
}

export function validateRegistration(form: FormData): { ok: true; value: { name: string; email: string; password: string; phone: string | null } } | { ok: false; errors: Errors } {
  const errors: Errors = {};
  const name = required(form.get('name'), 120);
  const email = required(form.get('email'), 160).toLowerCase();
  const password = required(form.get('password'), 200);
  const phoneRaw = required(form.get('phone'), 30);

  if (name.length < 3) errors.name = 'Enter your name.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (password.length < 10) errors.password = 'Use at least 10 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = 'Use letters and at least one number.';

  let phone: string | null = null;
  if (phoneRaw) {
    phone = normalizePhone(phoneRaw);
    if (!phone) errors.phone = 'Enter an Egyptian mobile number, or leave it empty.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, password, phone } };
}

/** At least 10 characters with a letter and a number, and not the seeded demo value. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return 'Use at least 10 characters.';
  if (password.length > 200) return 'Keep it under 200 characters.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return 'Include at least one letter and one number.';
  if (/^(changeme|password|vhuomo|atelier)/i.test(password)) return 'That password is too easy to guess.';
  return null;
}
