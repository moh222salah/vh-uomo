import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const queryOne = vi.fn();
const run = vi.fn();
const transaction = vi.fn();
vi.mock('@/lib/db', () => ({ db: vi.fn(), queryOne, run, transaction }));

describe('production demo-seed safety', () => {
  afterEach(() => vi.unstubAllEnvs());
  beforeEach(() => {
    vi.resetModules();
    queryOne.mockReset().mockResolvedValue({ count: 0 });
    run.mockReset();
    transaction.mockReset();
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SEED_DEMO', 'true');
    vi.stubEnv('ALLOW_PRODUCTION_DEMO_SEED', '');
  });

  it('does not write demo records in production without the explicit second opt-in', async () => {
    const { ensureSeed } = await import('@/lib/seed');
    await ensureSeed();
    expect(run).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });
  it('refuses to seed the catalogue before an owner password is supplied', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('SEED_DEMO', 'true');
    vi.stubEnv('SEED_OWNER_PASSWORD', '');
    const { ensureSeed } = await import('@/lib/seed');
    await expect(ensureSeed()).rejects.toThrow('SEED_OWNER_PASSWORD');
    expect(transaction).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });
});
