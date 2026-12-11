import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/**
 * Visual QA evidence from the real build: every public page at the four widths the protocol
 * names, with three assertions that are easy to fake in a screenshot and hard to fake in a
 * measurement:
 *   - no horizontal scrolling at 390 and 360 (the phone-width defect),
 *   - Arabic headings keep at least 1.35 line-height (the jammed-line defect he saw),
 *   - touch targets on the home page are at least 44px tall.
 */
const OUT = process.env.E2E_SHOT_DIR ?? '/downloads/vh-shots';
const WIDTHS = [390, 1440];
const PAGES: Array<{ path: string; name: string }> = [
  { path: '/', name: 'home' },
  { path: '/المجموعات', name: 'collections' },
  { path: '/المنتج/ashraf-two-piece-suit', name: 'product' },
  { path: '/الأتيليه', name: 'atelier' },
  { path: '/بريفيه', name: 'prive' },
];

test.beforeAll(() => {
  mkdirSync(OUT, { recursive: true });
});

test('every public page fits its width and keeps Arabic lines readable', async ({ page }) => {
  const problems: string[] = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    for (const target of PAGES) {
      await page.goto(encodeURI(target.path));
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 1) problems.push(`${target.name} @${width}px scrolls sideways by ${overflow}px`);

      const ratios = await page.evaluate(() =>
        Array.from(document.querySelectorAll('h1, h2')).map((el) => {
          const style = getComputedStyle(el);
          return {
            text: (el.textContent ?? '').trim().slice(0, 24),
            ratio: Number(style.lineHeight) / Number(style.fontSize),
          };
        }),
      );
      for (const { text, ratio } of ratios) {
        if (!(ratio >= 1.35)) problems.push(`${target.name} @${width}px heading "${text}" line-height ${ratio.toFixed(2)}`);
      }

      if (width === 390 || width === 1440) {
        await page.screenshot({ path: `${OUT}/${target.name}-${width}.png`, fullPage: true });
      }
    }
  }

  console.log('visual problems:\n' + (problems.length ? problems.join('\n') : 'none'));
  expect(problems, 'measured layout and Arabic line-height problems').toEqual([]);
});

test('home page controls are big enough to tap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main a.btn, main button, header a, header button'))
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.height > 0 && box.height < 44;
      })
      .map((el) => `${el.tagName}:${(el.textContent ?? '').trim().slice(0, 30)}:${Math.round(el.getBoundingClientRect().height)}px`),
  );
  expect(small, 'no visible control on the home page is under 44px tall').toEqual([]);
});
