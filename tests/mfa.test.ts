import { beforeAll, describe, expect, it, vi } from 'vitest';

const jar = new Map<string, string>();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => { jar.set(name, value); },
    delete: (name: string) => { jar.delete(name); },
  }),
}));
vi.mock('next/navigation', () => ({ redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); } }));

import { createTestDb, type TestDb } from './helpers/pglite';
import { codeAt, hashRecovery, newRecoveryCodes, newSecret, verifyCode } from '@/lib/totp';
import { completeChallenge, startChallenge, safeTarget } from '@/lib/auth';

const RFC_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

describe('totp', () => {
  it('matches the RFC 6238 vector', () => {
    expect(codeAt(RFC_SECRET, 1)).toBe('287082');
    expect(codeAt(RFC_SECRET, 37037036)).toBe('081804');
  });

  it('accepts one step of drift, rejects others and replays', () => {
    const now = 59_000;
    expect(verifyCode(RFC_SECRET, '287082', 0, now)).toBe(1);
    expect(verifyCode(RFC_SECRET, '287082', 1, now)).toBeNull();
    expect(verifyCode(RFC_SECRET, '287082', 0, now + 120_000)).toBeNull();
    expect(verifyCode(RFC_SECRET, '12345', 0, now)).toBeNull();
  });

  it('makes secrets and recovery codes in the expected shape', () => {
    expect(newSecret()).toMatch(/^[A-Z2-7]{32}$/);
    const codes = newRecoveryCodes();
    expect(codes).toHaveLength(8);
    expect(hashRecovery(codes[0]!)).toBe(hashRecovery(codes[0]!.replace('-', '').toUpperCase()));
  });
});

describe('sign-in challenge', () => {
  let db: TestDb;
  beforeAll(async () => {
    db = await createTestDb();
    await db.exec(`INSERT INTO users (id, email, password_hash, name, role) OVERRIDING SYSTEM VALUE VALUES (1, 's@x.test', 'x', 'Staff', 'staff')`);
  });

  it('refuses without a challenge, then passes with a code, once', async () => {
    expect((await completeChallenge('000000')).ok).toBe(false);
    const secret = newSecret();
    const recovery = 'abcde-12345';
    await db.query('UPDATE users SET totp_secret = $1, recovery_codes = $2 WHERE id = 1', [secret, JSON.stringify([hashRecovery(recovery)])]);

    await startChallenge(1);
    expect(await completeChallenge('000000')).toEqual({ ok: false, reason: 'wrong' });
    const step = Math.floor(Date.now() / 30_000);
    const good = await completeChallenge(codeAt(secret, step));
    expect(good.ok).toBe(true);
    expect(jar.has('vh_mfa')).toBe(false);

    await startChallenge(1);
    expect((await completeChallenge(recovery)).ok).toBe(true);
    await startChallenge(1);
    expect((await completeChallenge(recovery)).ok).toBe(false);
  });

  it('locks a challenge after five wrong codes', async () => {
    await startChallenge(1);
    for (let i = 0; i < 5; i += 1) await completeChallenge('111111');
    expect(await completeChallenge('111111')).toEqual({ ok: false, reason: 'locked' });
  });

  it('keeps redirects on this site', () => {
    expect(safeTarget('//evil.test', 'customer')).toBe('/account');
    expect(safeTarget('/account', 'owner')).toBe('/admin');
  });
});
