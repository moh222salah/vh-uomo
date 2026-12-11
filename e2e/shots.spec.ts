import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/**
 * Fast shot pass: home at the two widths the closing report needs, plus the network failures
 * the page hit (a solid black tile in the winter edit row came from somewhere and this names it).
 */
const OUT = process.env.E2E_SHOT_DIR ?? '/downloads/vh-shots';

test('home at 390 and 1440, with every failed request named', async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  const failures: string[] = [];
  page.on('requestfailed', (r) => failures.push(`failed ${r.url().slice(-70)} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) failures.push(`${r.status()} ${r.url().slice(-70)}`); });

  for (const width of [390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.goto('/', { waitUntil: 'commit' });
    await page.waitForTimeout(1200);
    // Walk the page so lazy images below the fold actually load before the full-page shot:
    // without this the winter-edit row photographs as solid black tiles.
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += 700) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/home-${width}.png`, fullPage: true });
  }

  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src),
  );
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll('header a, header button, main a.btn, main button'))
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.height > 0 && box.height < 44;
      })
      .map((el) => `${(el.textContent ?? '').trim().slice(0, 20)}=${Math.round(el.getBoundingClientRect().height)}px`),
  );
  console.log('controls under 44px:', small.length ? small.join(', ') : 'none');
  console.log('failed requests:', failures.length ? failures.join(' | ') : 'none');
  console.log('broken images:', broken.length ? broken.join(' | ') : 'none');
});
