import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/auth';

describe('password hashing', () => {
  it('never stores the plain password and verifies the right one', () => {
    const stored = hashPassword('CorrectHorse1');
    expect(stored.startsWith('scrypt$')).toBe(true);
    expect(stored).not.toContain('CorrectHorse1');
    expect(verifyPassword('CorrectHorse1', stored)).toBe(true);
  });

  it('rejects a wrong password and a malformed hash', () => {
    const stored = hashPassword('CorrectHorse1');
    expect(verifyPassword('correcthorse1', stored)).toBe(false);
    expect(verifyPassword('anything', 'not-a-hash')).toBe(false);
  });

  it('salts each hash so the same password yields a different digest', () => {
    expect(hashPassword('SamePassword1')).not.toBe(hashPassword('SamePassword1'));
  });
});
