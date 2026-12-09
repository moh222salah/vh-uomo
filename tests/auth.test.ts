import { describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';
import { hashPassword, verifyPassword } from '@/lib/auth';

describe('password hashing', () => {
  it('never stores the plain password and verifies the right one', async () => {
    const stored = await hashPassword('CorrectHorse1');
    expect(stored.startsWith('scrypt$')).toBe(true);
    expect(stored).not.toContain('CorrectHorse1');
    expect(await verifyPassword('CorrectHorse1', stored)).toBe(true);
  });

  it('rejects a wrong password and a malformed hash', async () => {
    const stored = await hashPassword('CorrectHorse1');
    expect(await verifyPassword('correcthorse1', stored)).toBe(false);
    expect(await verifyPassword('anything', 'not-a-hash')).toBe(false);
  });

  it('salts each hash so the same password yields a different digest', async () => {
    expect(await hashPassword('SamePassword1')).not.toBe(await hashPassword('SamePassword1'));
  });
});
