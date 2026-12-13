import { test, expect } from '@playwright/test';

/**
 * The language gate: Arabic is the public address of every page, English lives at /en, the
 * switch lands on the same page in the other language, and the rendered HTML declares both
 * languages to a search engine.
 */
test('Arabic is the default, /en is the English page, and the switch lands on the same page', async ({ page }) => {
  await page.goto('/product/ashraf-two-piece-suit', { waitUntil: 'commit' });
  await page.waitForSelector('h1');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // Rendered alternates, read from the document rather than from a build-time string.
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /\/en\/product\/ashraf-two-piece-suit$/,
  );
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /ashraf-two-piece-suit$/);
  expect(await page.locator('link[rel="canonical"]').getAttribute('href')).not.toContain('/en/');

  // The switch is a form; find it by its own submit button, not the first form on the page.
  await page.locator('header form button').first().click();
  await page.waitForLoadState('domcontentloaded');
  await expect(page).toHaveURL(/\/en\/product\/ashraf-two-piece-suit/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('h1')).toContainText('Ashraf');

  // And back, to the Arabic address of the same page.
  await page.locator('header form button').first().click();
  await page.waitForLoadState('domcontentloaded');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page).not.toHaveURL(/\/en\//);
});

test('the bare root defaults to English at /en', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForSelector('h1');
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});
