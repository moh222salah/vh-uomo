import { describe, expect, it } from 'vitest';
import { isEmail, normalizePhone, validateCheckout, validateRegistration } from '@/lib/validation';

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe('normalizePhone', () => {
  it('accepts local, international and bare Egyptian mobiles', () => {
    expect(normalizePhone('01012345678')).toBe('+201012345678');
    expect(normalizePhone('+20 101 234 5678')).toBe('+201012345678');
    expect(normalizePhone('1012345678')).toBe('+201012345678');
  });

  it('rejects landlines and nonsense', () => {
    expect(normalizePhone('0225740000')).toBeNull();
    expect(normalizePhone('hello')).toBeNull();
  });
});

describe('isEmail', () => {
  it('accepts a normal address and rejects a malformed one', () => {
    expect(isEmail('client@example.com')).toBe(true);
    expect(isEmail('client@example')).toBe(false);
  });
});

describe('validateCheckout', () => {
  const valid = {
    email: 'Client@Example.com', name: 'Mohamed Salah', phone: '01012345678',
    line1: '12 Abdel Khalek Tharwat', city: 'Downtown', governorate: 'Cairo', paymentMethod: 'cod',
  };

  it('accepts a complete form and lowercases the email', () => {
    const result = validateCheckout(form(valid));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.email).toBe('client@example.com');
      expect(result.value.phone).toBe('+201012345678');
    }
  });

  it('reports every missing field at once', () => {
    const result = validateCheckout(form({ email: 'nope', name: 'a', phone: '1', line1: 'x', city: '', governorate: '', paymentMethod: 'crypto' }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual(['city', 'email', 'governorate', 'line1', 'name', 'paymentMethod', 'phone']);
    }
  });
});

describe('validateRegistration', () => {
  it('requires a password with letters and digits', () => {
    const result = validateRegistration(form({ name: 'Client Name', email: 'a@b.com', password: 'onlyletters' }));
    expect(result.ok).toBe(false);
  });

  it('accepts a strong password and an optional phone', () => {
    const result = validateRegistration(form({ name: 'Client Name', email: 'a@b.com', password: 'strongpass1' }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.phone).toBeNull();
  });
});
