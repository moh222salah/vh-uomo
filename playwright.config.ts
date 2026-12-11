import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright runs the real journey against a running server and a real Postgres database.
 *
 * Locally: start the app on E2E_PORT (default 3010) with SEED_DEMO=true, then `npm run test:e2e`.
 * In CI the workflow does both. `channel: 'chrome'` uses a browser already installed on the
 * machine; set E2E_CHANNEL=bundled to use Playwright's own download instead.
 */
const PORT = Number(process.env.E2E_PORT ?? 3010);

export default defineConfig({
  testDir: './e2e',
  timeout: 240_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE ?? `http://127.0.0.1:${PORT}`,
    channel: process.env.E2E_CHANNEL === 'bundled' ? undefined : 'chrome',
    launchOptions: { args: ['--no-sandbox', '--disable-dev-shm-usage'] },
    screenshot: 'only-on-failure',
    trace: 'off',
    viewport: { width: 1440, height: 1000 },
    // A real user path the site must support: the 3D hero never initialises, so the journey
    // proves the business logic without the canvas holding the load event.
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
