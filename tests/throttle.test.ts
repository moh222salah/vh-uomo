import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from './helpers/db';
import { throttle } from '@/lib/throttle';

describe('durable throttle', () => {
  beforeAll(async () => { await getDb(); });

  it('blocks past the limit and reopens after the window', async () => {
    const key = `t:${Math.random()}`;
    expect((await throttle(key, 2, 1000, 0)).allowed).toBe(true);
    expect((await throttle(key, 2, 1000, 1)).allowed).toBe(true);
    expect((await throttle(key, 2, 1000, 2)).allowed).toBe(false);
    expect((await throttle(key, 2, 1000, 1001)).allowed).toBe(true);
  });
});
