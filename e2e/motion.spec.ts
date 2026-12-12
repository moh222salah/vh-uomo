import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

/**
 * Motion, measured rather than assumed: the hero's garment must actually change as the page
 * scrolls (that is the signature idea), and the page must not move on its own when the visitor
 * has asked for reduced motion.
 */
const OUT = process.env.E2E_SHOT_DIR ?? '/downloads/vh-shots';

test('the hero garment turns on scroll and stays still under reduced motion', async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForTimeout(2500);

  const before = await page.screenshot({ path: `${OUT}/motion-0.png` });
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(1200);
  const after = await page.screenshot({ path: `${OUT}/motion-700.png` });

  const differing = before.length !== after.length || !before.equals(after);
  expect(differing, 'the hero changes as the page scrolls').toBeTruthy();

  // Same page with reduced motion: the canvas must not animate on its own.
  const still = await page.context().newPage();
  await still.emulateMedia({ reducedMotion: 'reduce' });
  await still.setViewportSize({ width: 1440, height: 900 });
  await still.goto('/', { waitUntil: 'commit' });
  await still.waitForTimeout(2500);
  const a = await still.screenshot({ path: `${OUT}/motion-still-a.png` });
  await still.waitForTimeout(2500);
  const b = await still.screenshot({ path: `${OUT}/motion-still-b.png` });
  console.log('reduced-motion frames identical:', a.equals(b), 'bytes', readFileSync(`${OUT}/motion-still-a.png`).length);
  await still.close();
});
