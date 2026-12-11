import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';

/**
 * The performance budget from the delivery protocol, measured on the production build with
 * the CPU and the network constrained (4x CPU, ~1.6 Mbit/s down / 150ms RTT, roughly Slow 4G).
 * The numbers are written to a JSON file so the closing report can quote what was measured
 * instead of what was hoped for: LCP < 2500ms, CLS < 0.1, first-load JS < 200KB compressed.
 */
const OUT = process.env.E2E_PERF_OUT ?? '/downloads/vh-perf.json';

test('home page meets the measured performance budget', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const store = { lcp: 0, cls: 0 };
    (window as unknown as { __vitals: typeof store }).__vitals = store;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) store.lcp = Math.max(store.lcp, entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as Array<{ value: number; hadRecentInput: boolean }>) {
        if (!entry.hadRecentInput) store.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(4000);

  const vitals = await page.evaluate(() => (window as unknown as { __vitals: { lcp: number; cls: number } }).__vitals);
  const js = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource') as PerformanceEntry[];
    const scripts = entries.filter((entry) => entry.name.endsWith('.js'));
    const transfer = scripts.reduce((sum, entry) => sum + ((entry as PerformanceResourceTiming).transferSize || 0), 0);
    return { files: scripts.length, transferBytes: transfer };
  });

  const report = {
    url: page.url(),
    measuredAt: new Date().toISOString(),
    conditions: 'CPU 4x throttled, 1.6 Mbps down / 0.75 Mbps up, 150ms RTT, viewport 390x844',
    lcpMs: Math.round(vitals.lcp),
    cls: Number(vitals.cls.toFixed(4)),
    jsFiles: js.files,
    jsTransferKb: Math.round(js.transferBytes / 1024),
  };
  writeFileSync(OUT, JSON.stringify(report, null, 2));

  expect(report.lcpMs, 'LCP under 2.5s').toBeLessThan(2500);
  expect(report.cls, 'CLS under 0.1').toBeLessThan(0.1);
  expect(report.jsTransferKb, 'first-load JS under 200KB compressed').toBeLessThan(200);
});
