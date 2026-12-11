import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

/**
 * The performance budget from the delivery protocol, measured on the production build with the
 * CPU and the network constrained (4x CPU, ~1.6 Mbit/s down / 150ms RTT, roughly Slow 4G).
 *
 * Every number is measured, never estimated:
 *   LCP, CLS and INP from the browser's own PerformanceObserver entries,
 *   first-load JavaScript twice: what the network transferred, and the gzip size of the same
 *   chunks on disk, so a server that happens not to compress cannot flatter the number.
 *
 * The budget: LCP < 2500ms, CLS < 0.1, INP < 200ms, first-load JS < 200KB compressed (the lazy
 * 3D bundle excluded, which is why the chunks the first paint needs are the ones measured).
 */
const OUT = process.env.E2E_PERF_OUT ?? '/downloads/vh-perf.json';

test('the storefront meets the measured performance budget', async ({ page, context }) => {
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
    const store: { lcp: number; cls: number; interactions: number[]; fcp: number } = {
      lcp: 0,
      cls: 0,
      interactions: [],
      fcp: 0,
    };
    (window as unknown as { __vitals: typeof store }).__vitals = store;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) store.lcp = Math.max(store.lcp, entry.startTime);
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as Array<{ value: number; hadRecentInput: boolean }>) {
        if (!entry.hadRecentInput) store.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as Array<{ interactionId?: number; duration: number }>) {
        if (entry.interactionId) store.interactions.push(entry.duration);
      }
      // durationThreshold is part of the Event Timing spec but not yet in the TypeScript DOM lib.
    }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') store.fcp = entry.startTime;
      }
    }).observe({ type: 'paint', buffered: true });
  });

  const navigation = await page.goto('/', { waitUntil: 'load' });
  const serverTiming = await navigation?.headerValue('server-timing');
  await page.waitForTimeout(4000);

  const vitals = await page.evaluate(
    () => (window as unknown as { __vitals: { lcp: number; cls: number; interactions: number[]; fcp: number } }).__vitals,
  );

  // A real interaction the page offers: choosing a size on a product, which is a client-side
  // state change with no navigation, so its event duration is a true INP sample.
  await page.goto(encodeURI('/المنتج/ashraf-two-piece-suit'), { waitUntil: 'commit' });
  const sizeButton = page.locator('form:has(input[name="variantId"]) button[type="button"][data-selected]:not(.swatch)').first();
  await sizeButton.waitFor({ state: 'attached', timeout: 60_000 });
  const before = await page.evaluate(() => (window as unknown as { __vitals: { interactions: number[] } }).__vitals?.interactions.length ?? 0);
  await sizeButton.click({ force: true });
  await page.waitForTimeout(1200);
  const interaction = await page.evaluate(
    (previous: number) => {
      const store = (window as unknown as { __vitals?: { interactions: number[] } }).__vitals;
      const all = store?.interactions ?? [];
      const fresh = all.slice(previous);
      return { samples: fresh, max: fresh.length ? Math.max(...fresh) : 0 };
    },
    before,
  );

  // First-load JavaScript: what the network paid, and the gzip size of the same chunks on disk.
  const scripts = await page.evaluate(() =>
    (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
      .filter((entry) => entry.name.endsWith('.js'))
      .map((entry) => ({ url: entry.name, transferSize: entry.transferSize || 0 })),
  );
  const transferred = scripts.reduce((sum, script) => sum + script.transferSize, 0);
  let compressed = 0;
  const measuredChunks: string[] = [];
  for (const script of scripts) {
    const pathname = new URL(script.url).pathname;
    const relative = pathname.startsWith('/_next/') ? pathname.slice('/_next/'.length) : pathname.replace(/^\//, '');
    try {
      const bytes = readFileSync(join(process.cwd(), '.next', relative));
      compressed += gzipSync(bytes).length;
      measuredChunks.push(`${relative} ${(gzipSync(bytes).length / 1024).toFixed(1)}KB`);
    } catch {
      measuredChunks.push(`${relative} (not found on disk)`);
    }
  }

  const report = {
    url: page.url(),
    measuredAt: new Date().toISOString(),
    method: {
      build: 'next build, served by next start (production build)',
      cpu: '4x throttle via CDP Emulation.setCPUThrottlingRate',
      network: '1.6 Mbps down / 0.75 Mbps up, 150ms RTT via CDP Network.emulateNetworkConditions',
      viewport: '390x844',
      lcp: 'PerformanceObserver largest-contentful-paint, buffered',
      cls: 'PerformanceObserver layout-shift, hadRecentInput false, summed',
      inp: 'PerformanceObserver event with interactionId (durationThreshold 16ms), one size-selection click on a product',
      js: 'gzip size of the .js resources the page loaded, read from .next on disk; transferSize from the same resources',
    },
    serverTiming: serverTiming ?? null,
    lcpMs: Math.round(vitals.lcp),
    fcpMs: Math.round(vitals.fcp),
    cls: Number(vitals.cls.toFixed(4)),
    inpMs: Math.round(interaction.max),
    inpSamples: interaction.samples.map((value) => Math.round(value)),
    jsFiles: scripts.length,
    jsTransferKb: Math.round(transferred / 1024),
    jsCompressedKb: Math.round(compressed / 1024),
    chunks: measuredChunks,
  };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, chunks: undefined }, null, 2));

  expect(report.lcpMs, 'LCP under 2.5s').toBeLessThan(2500);
  expect(report.cls, 'CLS under 0.1').toBeLessThan(0.1);
  expect(report.inpMs, 'INP under 200ms').toBeLessThan(200);
  expect(report.jsCompressedKb, 'first-load JS under 200KB compressed').toBeLessThan(200);
});
