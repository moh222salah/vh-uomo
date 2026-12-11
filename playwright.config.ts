import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright runs the real journey against a running server and a real Postgres database.
 *
 * Locally: start the app on E2E_PORT (default 3010) with SEED_DEMO=true, then
 *   npx playwright test --project=journey
 * In CI the workflow starts the server and runs every project.
 *
 * Each suite is its own project, and each of the four visual widths is its own project, so the
 * sweep runs as four separate runs. One process cannot hold four widths of full-page
 * screenshots plus the journey without running past its timeout, and a width that never ran is
 * a width with no evidence behind it. `npm run test:visual` runs the four width projects in
 * sequence, one after the other.
 */
const PORT = Number(process.env.E2E_PORT ?? 3010);

const common = {
  baseURL: process.env.E2E_BASE ?? `http://127.0.0.1:${PORT}`,
  channel: process.env.E2E_CHANNEL === 'bundled' ? undefined : 'chrome',
  launchOptions: { args: ['--no-sandbox', '--disable-dev-shm-usage'] },
  screenshot: 'only-on-failure' as const,
  trace: 'off' as const,
  // A real user path the site must support: the 3D hero never initialises, so the journey
  // proves the business logic without the canvas holding the load event.
  reducedMotion: 'reduce' as const,
};

export default defineConfig({
  testDir: './e2e',
  timeout: 240_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { ...common, viewport: { width: 1440, height: 1000 } },
  projects: [
    { name: 'journey', testMatch: /journey\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    // The language gate: Arabic default, /en address, rendered hreflang, the switch.
    { name: 'gate', testMatch: /gate\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'motion', testMatch: /motion\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'security', testMatch: /security\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'a11y', testMatch: /a11y\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    { name: 'perf', testMatch: /perf\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'visual-360',
      testMatch: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 } },
    },
    {
      name: 'visual-390',
      testMatch: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'visual-768',
      testMatch: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
    },
    {
      name: 'visual-1440',
      testMatch: /visual\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
  ],
});
