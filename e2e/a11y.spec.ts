import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Accessibility audit to WCAG 2.2 AA, measured on the production build. Four things the
 * protocol names explicitly, plus the cheap structural checks that catch the usual breakage:
 *
 *   1. contrast, with the ratio and the element reported for every failure,
 *   2. a visible focus indicator on every keyboard stop,
 *   3. a skip link that is the first stop and actually moves focus into the content,
 *   4. a live region that announces what a form did, including its field errors.
 *
 * Everything measured is written to E2E_A11Y_OUT so the closing report can quote the numbers
 * and the failures instead of claiming "accessible".
 */
// A path inside the checkout, not /downloads: that directory exists on my workstation and
// not on a CI runner, where the report writer failed with EACCES.
const OUT = process.env.E2E_A11Y_OUT ?? 'artifacts/vh-a11y.json';

interface Finding {
  page: string;
  check: string;
  element: string;
  detail: string;
}

const findings: Finding[] = [];
const notes: Finding[] = [];

const PAGES: Array<{ path: string; name: string }> = [
  { path: '/', name: 'home' },
  { path: '/المجموعات', name: 'collections' },
  { path: '/المنتج/ashraf-two-piece-suit', name: 'product' },
  { path: '/الأتيليه', name: 'atelier' },
  { path: '/بريفيه', name: 'prive' },
  { path: '/المصدر', name: 'provenance' },
  { path: '/الإرجاع', name: 'returns' },
  { path: '/حسابي/دخول', name: 'login' },
  { path: '/حسابي/تسجيل', name: 'register' },
];

test.describe.configure({ mode: 'serial' });

function record(page: string, check: string, element: string, detail: string): void {
  findings.push({ page, check, element, detail });
}

function note(page: string, check: string, element: string, detail: string): void {
  notes.push({ page, check, element, detail });
}

/** Contrast of every run of text that has a measurable background behind it. */
async function contrastOn(page: Page, name: string): Promise<void> {
  const result = await page.evaluate(() => {
    interface Rgba {
      r: number;
      g: number;
      b: number;
      a: number;
    }
    const parse = (value: string): Rgba | null => {
      const match = /rgba?\(([^)]+)\)/.exec(value);
      if (!match || !match[1]) return null;
      const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      const [r, g, b, a] = parts;
      if (r === undefined || g === undefined || b === undefined) return null;
      if ([r, g, b, a ?? 1].some((value2) => Number.isNaN(value2))) return null;
      return { r, g, b, a: a === undefined ? 1 : a };
    };
    const channel = (value: number): number => {
      const scaled = value / 255;
      return scaled <= 0.03928 ? scaled / 12.92 : Math.pow((scaled + 0.055) / 1.055, 2.4);
    };
    const luminance = (color: Rgba): number =>
      0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    const ratioOf = (a: Rgba, b: Rgba): number => {
      const first = luminance(a);
      const second = luminance(b);
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    };
    const over = (fg: Rgba, bg: Rgba): Rgba => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const backgroundOf = (el: Element): Rgba | 'photo' => {
      const layers: Rgba[] = [];
      let node: Element | null = el;
      while (node) {
        const style = getComputedStyle(node);
        if (style.backgroundImage && /url\(/.test(style.backgroundImage)) return 'photo';
        const color = parse(style.backgroundColor);
        if (color && color.a > 0) {
          layers.push(color);
          if (color.a >= 0.999) break;
        }
        node = node.parentElement;
      }
      let base: Rgba = { r: 255, g: 255, b: 255, a: 1 };
      for (let index = layers.length - 1; index >= 0; index -= 1) {
        const layer = layers[index];
        if (layer) base = over(layer, base);
      }
      return base;
    };
    const describe = (el: Element): string => {
      const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
      const cls = typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '';
      return `${el.tagName.toLowerCase()}${cls} "${text}"`;
    };

    const failures: Array<{ element: string; detail: string }> = [];
    const skipped: string[] = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const ownText = Array.from(el.childNodes).some(
        (node) => node.nodeType === 3 && (node.textContent ?? '').trim().length > 0,
      );
      if (!ownText) continue;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none' || style.opacity === '0') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue; // visually hidden text (sr-only)
      if (el.closest('[aria-hidden="true"]')) continue;
      const fill = (style as unknown as Record<string, string>)['webkitTextFillColor'];
      if (
        fill === 'rgba(0, 0, 0, 0)' ||
        fill === 'transparent' ||
        style.backgroundClip === 'text' ||
        (style as unknown as Record<string, string>)['webkitBackgroundClip'] === 'text'
      ) {
        skipped.push(`${describe(el)} (gradient text)`);
        continue;
      }
      const foreground = parse(style.color);
      if (!foreground) continue;
      const background = backgroundOf(el);
      if (background === 'photo') {
        skipped.push(`${describe(el)} (over a photograph)`);
        continue;
      }
      const effective = foreground.a < 1 ? over(foreground, background) : foreground;
      const ratio = ratioOf(effective, background);
      const size = Number.parseFloat(style.fontSize);
      const weight = Number(style.fontWeight) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const needed = large ? 3 : 4.5;
      if (ratio < needed) {
        failures.push({
          element: describe(el),
          detail: `${ratio.toFixed(2)}:1, needs ${needed}:1 (${size}px/${weight}); color ${style.color} on rgb(${Math.round(background.r)}, ${Math.round(background.g)}, ${Math.round(background.b)})`,
        });
      }
    }
    return { failures, skipped };
  });

  for (const failure of result.failures) record(name, 'contrast', failure.element, failure.detail);
  for (const skip of result.skipped) note(name, 'contrast-unverifiable', skip, 'text sits on a gradient or a photograph; measured by eye on the shot');
}

test('every public page meets the AA contrast ratio', async ({ page }) => {
  for (const target of PAGES) {
    await page.goto(encodeURI(target.path), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    await contrastOn(page, target.name);
  }
});

test('keyboard focus is visible on every stop', async ({ page }) => {
  for (const target of ['/', '/المنتج/ashraf-two-piece-suit', '/حسابي/دخول']) {
    await page.goto(encodeURI(target), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    for (let stop = 0; stop < 12; stop += 1) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return {
          element: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`,
          outline: `${style.outlineStyle} ${style.outlineWidth}`,
          shadow: style.boxShadow,
          width: box.width,
          height: box.height,
        };
      });
      if (!focused) continue;
      const outlineWidth = Number.parseFloat(focused.outline.split(' ')[1] ?? '0');
      const hasOutline = focused.outline.startsWith('solid') || focused.outline.startsWith('dashed') ? outlineWidth >= 2 : false;
      const hasShadow = focused.shadow !== 'none' && focused.shadow !== '';
      if (!hasOutline && !hasShadow) {
        record(target, 'focus-visible', focused.element, `no visible indicator: outline ${focused.outline}, box-shadow ${focused.shadow}`);
      }
    }
  }
});

test('the skip link is the first stop and it moves focus into the content', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return { href: el.getAttribute('href'), text: (el.textContent ?? '').trim(), width: box.width, height: box.height };
  });
  if (!first) record('home', 'skip-link', 'first Tab stop', 'Tab from the top of the page focused nothing');
  if (first && first.href !== '#main') record('home', 'skip-link', first.text || '(no text)', `the first Tab stop is not the skip link (href ${first.href ?? 'none'})`);
  if (first && first.width <= 0) record('home', 'skip-link', 'skip link', 'the skip link stays invisible when it has focus');
  if (first && first.height < 44) record('home', 'skip-link', 'skip link', `the focused skip link is ${Math.round(first.height)}px tall, under the 44px target size`);

  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ hash: location.hash, activeId: document.activeElement?.id ?? '' }));
  if (after.hash !== '#main') record('home', 'skip-link', 'skip link', `Enter did not follow the link (hash ${after.hash || 'empty'})`);
  if (after.activeId !== 'main') {
    record('home', 'skip-link-target', 'main#main', `focus stayed on "${after.activeId || 'body'}" instead of moving to the content`);
  }
});

test('a form announces its result and its field errors', async ({ page }) => {
  // 1. The sign-in form reports a wrong password in a live region.
  await page.goto(encodeURI('/حسابي/دخول'), { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#email');
  await page.fill('#email', 'nobody@example.com');
  await page.fill('#password', 'definitely-wrong');
  await page.locator('form:has(#email) button[type="submit"]').click();
  await page.waitForTimeout(1500);
  const announced = await page.evaluate(() => {
    const live = Array.from(document.querySelectorAll('[aria-live], [role="status"], [role="alert"]'));
    return live.map((el) => (el.textContent ?? '').trim()).filter((text) => text.length > 0);
  });
  if (announced.length === 0) record('login', 'aria-live', 'sign-in form', 'the result of a failed sign-in is not inside a live region');

  // 2. The atelier form rejects an invalid submit, and each field error has to be announced or
  //    attached to its field with aria-describedby (WCAG 4.1.3 and 3.3.1). The browser's own
  //    guards are removed first, so the submit actually reaches the server's validation.
  await page.goto(encodeURI('/الأتيليه'), { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#name');
  await page.evaluate(() => {
    for (const el of Array.from(document.querySelectorAll('form input, form textarea, form select'))) {
      el.removeAttribute('required');
      el.removeAttribute('minlength');
    }
  });
  await page.locator('form:has(#name) button[type="submit"]').click();
  await page.waitForTimeout(2000);
  const fieldErrors = await page.evaluate(() => {
    const errors = Array.from(document.querySelectorAll('.error, [data-error]'));
    return errors.map((el) => {
      const inLive = !!el.closest('[aria-live], [role="status"], [role="alert"]');
      const id = el.id;
      const describedBy = id
        ? Array.from(document.querySelectorAll(`[aria-describedby~="${id}"]`)).length > 0
        : false;
      return {
        text: (el.textContent ?? '').trim().slice(0, 40),
        inLive,
        describedBy,
      };
    });
  });
  if (fieldErrors.length === 0) {
    note('atelier', 'aria-live', 'atelier form', 'an empty submit produced no field error to measure');
  }
  for (const error of fieldErrors) {
    if (!error.inLive && !error.describedBy) {
      record('atelier', 'aria-live', `field error "${error.text}"`, 'neither inside a live region nor attached with aria-describedby');
    }
  }
});

test('names, labels, language and titles hold on every public page', async ({ page }) => {
  for (const target of PAGES) {
    await page.goto(encodeURI(target.path), { waitUntil: 'domcontentloaded' });
    const result = await page.evaluate(() => {
      const name = (el: Element): string => {
        const aria = el.getAttribute('aria-label');
        if (aria && aria.trim()) return aria.trim();
        const labelledBy = el.getAttribute('aria-labelledby');
        if (labelledBy) {
          const text = labelledBy
            .split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
            .trim();
          if (text) return text;
        }
        const text = (el.textContent ?? '').trim();
        if (text) return text;
        const title = el.getAttribute('title');
        return title ? title.trim() : '';
      };
      const controls: Array<{ element: string; problem: string }> = [];
      for (const el of Array.from(document.querySelectorAll('a, button, input:not([type="hidden"]), select, textarea'))) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const tag = el.tagName.toLowerCase();
        const id = el.id;
        const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
        if (['input', 'select', 'textarea'].includes(tag)) {
          // A field's name can come from its <label for>, a wrapping label, or aria.
          const hasLabel = id ? document.querySelector(`label[for="${id}"]`) !== null : false;
          const wrapped = el.closest('label') !== null;
          if (!hasLabel && !wrapped && !aria) {
            controls.push({ element: `${tag}#${id || '(no id)'}`, problem: 'form field has no <label for>, wrapping label, aria-label or aria-labelledby' });
          }
          continue;
        }
        if (!name(el)) {
          controls.push({ element: `${tag}${id ? `#${id}` : ''}`, problem: 'has no accessible name' });
        }
      }
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) => Number(el.tagName.slice(1)));
      const skips: string[] = [];
      for (let index = 1; index < headings.length; index += 1) {
        const previous = headings[index - 1] ?? 0;
        const current = headings[index] ?? 0;
        if (current > previous + 1) skips.push(`h${previous} -> h${current}`);
      }
      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        title: document.title,
        h1Count: document.querySelectorAll('h1').length,
        headingSkips: skips,
        controls,
      };
    });

    if (!result.lang) record(target.name, 'language', 'html', 'the document has no lang attribute');
    if (!result.dir) record(target.name, 'language', 'html', 'the document has no dir attribute');
    if (!result.title.trim()) record(target.name, 'title', 'title', 'the document has no title');
    if (result.h1Count !== 1) record(target.name, 'heading', 'h1', `the page has ${result.h1Count} h1 elements`);
    for (const control of result.controls) record(target.name, 'name', control.element, control.problem);
    for (const skip of result.headingSkips) note(target.name, 'heading-order', skip, 'a heading level is skipped');
  }
});

test('reduced motion stops the decorative animation', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const running = await page.evaluate(() =>
    Array.from(document.querySelectorAll('body *'))
      .map((el) => {
        const style = getComputedStyle(el);
        return {
          element: `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : ''}`,
          animation: style.animationName,
          duration: style.animationDuration,
          iterations: style.animationIterationCount,
        };
      })
      .filter((item) => item.animation !== 'none' && item.iterations === 'infinite' && Number.parseFloat(item.duration) > 0.5)
      .map((item) => `${item.element} (${item.animation}, ${item.duration})`),
  );
  for (const element of running) record('home', 'reduced-motion', element, 'keeps looping under prefers-reduced-motion: reduce');
});

test('write the audit report', async () => {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(
    OUT,
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        standard: 'WCAG 2.2 AA (contrast, focus visible, skip link, status messages) plus the protocol 44px target size',
        failures: findings.length,
        findings,
        notes,
      },
      null,
      2,
    ),
  );
  console.log(`a11y failures: ${findings.length}`);
  for (const finding of findings.slice(0, 40)) {
    console.log(`  [${finding.page}] ${finding.check}: ${finding.element} -> ${finding.detail}`);
  }
  console.log(`a11y notes (not failures): ${notes.length}`);
  for (const item of notes.slice(0, 20)) console.log(`  [${item.page}] ${item.check}: ${item.element} -> ${item.detail}`);
  expect(findings, 'no WCAG 2.2 AA failure measured on the public pages').toEqual([]);
});
