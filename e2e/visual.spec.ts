import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/**
 * Visual QA evidence from the real build: every public page at the width of the project that is
 * running. The four widths are four Playwright projects (visual-360, visual-390, visual-768,
 * visual-1440), so each one is its own run and none of them is skipped for lack of time.
 *
 * Every page is measured, not eyeballed:
 *   - it must not scroll sideways (the phone-width defect he saw),
 *   - no image may fail to render (a solid black tile is a banned placeholder),
 *   - no console error may be logged,
 *   - every primary control must be at least 44px tall, and an icon-only control at least 44px
 *     wide. Inline text links inside prose are measured and reported, not asserted: WCAG 2.2 AA
 *     exempts targets that sit in a sentence, and the protocol's 44px rule is about controls.
 */
const OUT = process.env.E2E_SHOT_DIR ?? '/downloads/vh-shots';

interface Target {
  path: string;
  name: string;
  status?: number;
}

const PAGES: Target[] = [
  { path: '/', name: 'home' },
  { path: '/المجموعات', name: 'collections' },
  { path: '/المنتج/ashraf-two-piece-suit', name: 'product' },
  { path: '/الأتيليه', name: 'atelier' },
  { path: '/بريفيه', name: 'prive' },
  { path: '/المصدر', name: 'provenance' },
  { path: '/الإرجاع', name: 'returns' },
  { path: '/السلة', name: 'cart' },
  { path: '/حسابي/دخول', name: 'login' },
  { path: '/حسابي/تسجيل', name: 'register' },
  { path: '/صفحة-غير-موجودة', name: 'not-found', status: 404 },
];

test.beforeAll(() => {
  mkdirSync(OUT, { recursive: true });
});

/** Walks the page so lazy images below the fold load before a full-page shot is taken. */
async function settle(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 900) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
}

interface Measurement {
  overflow: number;
  lineHeightBelowFloor: string[];
  lineHeightUndeclared: string[];
  brokenImages: string[];
  smallControls: string[];
  narrowIconControls: string[];
  inlineLinks: string[];
  unlabelledImages: string[];
}

async function measure(page: Page): Promise<Measurement> {
  return page.evaluate(() => {
    const label = (el: Element): string => {
      const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 34);
      return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : ''} "${text}"`;
    };
    const visible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const isInlineInProse = (el: Element): boolean =>
      el.tagName === 'A' && !!el.closest('p, li, .prose, footer nav, .footer-links');

    const primary = Array.from(
      document.querySelectorAll('button, input:not([type="hidden"]), select, textarea, [role="button"], a.btn, .btn, header a, .navlink'),
    ).filter(visible);
    // A control wrapped in a <label> is tapped through the label, so the label's box is the
    // target a thumb actually has to hit. A visually hidden radio inside a label is not a 1px
    // target: the label around it is the target.
    const targetOf = (el: Element): { width: number; height: number } => {
      const label = el.closest('label');
      if (label && el instanceof HTMLInputElement) {
        const box = label.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }
      const box = el.getBoundingClientRect();
      return { width: box.width, height: box.height };
    };
    const links = Array.from(document.querySelectorAll('a')).filter(visible);

    const smallControls: string[] = [];
    const narrowIconControls: string[] = [];
    const inlineLinks: string[] = [];
    for (const el of primary) {
      const rect = targetOf(el);
      if (rect.height < 44) smallControls.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
      const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim();
      if (rect.width < 44 && text.length <= 2) narrowIconControls.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
    }
    for (const el of links) {
      if (primary.includes(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.height < 44 || rect.width < 44) {
        if (isInlineInProse(el)) inlineLinks.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
      }
    }

    const brokenImages = Array.from(document.images)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src);
    const unlabelledImages = Array.from(document.images)
      .filter((img) => !img.getAttribute('alt') && img.getAttribute('aria-hidden') !== 'true' && !img.closest('[aria-hidden="true"]'))
      .map((img) => img.currentSrc || img.src);

    // Arabic type floor from protocol section 04-c: 1.35 for large headings, 1.55 for body.
    // getComputedStyle returns the keyword "normal" when nothing is declared, and "normal" is
    // not a ratio: it is its own finding (no declared floor), never a NaN ratio.
    const lineHeightBelowFloor: string[] = [];
    const lineHeightUndeclared: string[] = [];
    // Section 04-c splits by size, not by tag: 1.35 for large headings, 1.55 for running text.
    // A 62px display wordmark in a <p> is large type, so it takes the 1.35 floor; a 14px caption
    // takes 1.55 however it is tagged.
    const LARGE_TEXT_PX = 24;
    for (const el of Array.from(document.querySelectorAll('h1, h2, h3, p, li'))) {
      const ownText = Array.from(el.childNodes).some((node) => node.nodeType === 3 && (node.textContent ?? '').trim().length > 0);
      if (!ownText || !visible(el)) continue;
      const style = getComputedStyle(el);
      const size = Number.parseFloat(style.fontSize);
      if (!Number.isFinite(size) || size === 0) continue;
      const floor = size >= LARGE_TEXT_PX ? 1.35 : 1.55;
      const raw = style.lineHeight;
      const declared = Number.parseFloat(raw);
      const text = `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28)}" ${size}px`;
      if (raw === 'normal' || !Number.isFinite(declared)) {
        lineHeightUndeclared.push(`${text} has no declared line-height (computed "normal")`);
        continue;
      }
      const ratio = declared / size;
      // 1.55 computed from px can land at 1.5499999; compare with a tolerance rather than
      // failing a page that is exactly on the floor.
      if (ratio < floor - 0.005) lineHeightBelowFloor.push(`${text} line-height ${ratio.toFixed(2)}, floor ${floor}`);
    }

    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      lineHeightBelowFloor,
      lineHeightUndeclared,
      brokenImages,
      smallControls,
      narrowIconControls,
      inlineLinks,
      unlabelledImages,
    };
  });
}

/**
 * Evidence capture. Headless Chromium sometimes refuses a full-page capture on a tall page
 * ("Unable to capture screenshot", seen on collections at 1440). The screenshot is evidence,
 * not an assertion: retry once, then fall back to the viewport so the page's layout, control
 * and line-height checks still decide the test.
 */
async function capture(page: Page, file: string): Promise<void> {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      await page.screenshot({ path: file, fullPage: true, animations: 'disabled', caret: 'hide' });
      return;
    } catch (error) {
      if (attempt === 2) {
        console.log(`[screenshot] full-page capture failed twice (${(error as Error).message}); falling back to the viewport`);
        await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
        return;
      }
      await page.waitForTimeout(500);
    }
  }
}

for (const target of PAGES) {
  test(`${target.name} holds its width and its controls`, async ({ page }) => {
    const width = page.viewportSize()?.width ?? 0;
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200));
    });
    page.on('requestfailed', (request) => failedRequests.push(`failed ${request.url().slice(-70)} ${request.failure()?.errorText ?? ''}`));
    page.on('response', (response) => {
      if (response.status() >= 400 && !response.url().includes('favicon')) failedRequests.push(`${response.status()} ${response.url().slice(-70)}`);
    });

    const response = await page.goto(encodeURI(target.path), { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `${target.name} answers with the expected status`).toBe(target.status ?? 200);
    await settle(page);
    await capture(page, `${OUT}/${target.name}-${width}.png`);

    const found = await measure(page);
    console.log(
      `[${target.name} @${width}] overflow=${found.overflow} brokenImages=${found.brokenImages.length} smallControls=${found.smallControls.length} inlineLinksUnder44=${found.inlineLinks.length} lineHeightBelowFloor=${found.lineHeightBelowFloor.length} lineHeightUndeclared=${found.lineHeightUndeclared.length}`,
    );
    if (found.inlineLinks.length > 0) console.log(`[${target.name} @${width}] inline links under 44: ${found.inlineLinks.join(' | ')}`);

    expect(found.overflow, `${target.name} @${width}px does not scroll sideways`).toBeLessThanOrEqual(1);
    expect(found.brokenImages, `${target.name} @${width}px has no image that failed to render`).toEqual([]);
    expect(found.unlabelledImages, `${target.name} @${width}px labels every image`).toEqual([]);
    expect(found.smallControls, `${target.name} @${width}px keeps every control at least 44px tall`).toEqual([]);
    expect(found.narrowIconControls, `${target.name} @${width}px keeps icon-only controls at least 44px wide`).toEqual([]);
    // The 404 page legitimately answers 404 and the browser logs that as a console error, so
    // both the console and the request assertions only apply to the pages that must answer 200.
    if (!target.status) {
      expect(consoleErrors, `${target.name} @${width}px logs no console error`).toEqual([]);
    expect(found.lineHeightBelowFloor, `${target.name} @${width}px keeps line-height at or above the Arabic floor`).toEqual([]);
    expect(found.lineHeightUndeclared, `${target.name} @${width}px declares a line-height instead of leaving it normal`).toEqual([]);
      expect(failedRequests, `${target.name} @${width}px loads every request`).toEqual([]);
    }
  });
}
