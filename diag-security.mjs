import { chromium } from '@playwright/test';

const BASE = 'http://127.0.0.1:3010';
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
const posts = [];
page.on('request', (r) => {
  if (r.method() === 'POST') posts.push(`POST ${r.url().slice(0, 80)} next-action=${r.headers()['next-action'] ?? '-'}`);
});
page.on('response', async (r) => {
  if (r.request().method() === 'POST') posts.push(`  <- ${r.status()} ${r.url().slice(0, 60)}`);
});
page.on('console', (m) => { if (m.type() === 'error') posts.push(`console.error: ${m.text().slice(0, 200)}`); });
page.on('pageerror', (e) => posts.push(`pageerror: ${String(e).slice(0, 200)}`));

// build a real cart
await page.goto(`${BASE}/${encodeURIComponent('المنتج')}/ashraf-two-piece-suit`, { waitUntil: 'commit' });
const form = page.locator('form:has(input[name="variantId"])');
await form.waitFor({ state: 'attached' });
const sizes = form.locator('button[type="button"][data-selected]:not(.swatch)');
const n = await sizes.count();
for (let i = 0; i < n; i += 1) { if (!(await sizes.nth(i).isDisabled())) { await sizes.nth(i).click(); break; } }
await form.locator('button[type="submit"]').click();
await page.waitForURL(/cart|%D8%A7%D9%84%D8%B3%D9%84%D8%A9/, { timeout: 20000 });

await page.goto(`${BASE}/${encodeURIComponent('الدفع')}`, { waitUntil: 'commit' });
await page.waitForSelector('#checkout-form');
await page.waitForTimeout(1500); // let React hydrate before stripping the browser's guards

await page.evaluate(() => {
  for (const el of Array.from(document.querySelectorAll('#checkout-form input, #checkout-form select, #checkout-form textarea'))) {
    el.removeAttribute('required');
    el.removeAttribute('minlength');
    el.removeAttribute('pattern');
    if (el instanceof HTMLInputElement && el.type === 'email') el.type = 'text';
  }
});
await page.fill('#name', 'ab');
await page.fill('#phone', '123');
await page.fill('#email', 'not-an-email');
await page.fill('#line1', 'abc');
await page.fill('#city', 'x');
await page.locator('#checkout-form button[type="submit"]').click();
await page.waitForTimeout(4000);

const state = await page.evaluate(() => ({
  url: location.href,
  errorCount: document.querySelectorAll('.error').length,
  errors: Array.from(document.querySelectorAll('.error')).map((e) => (e.textContent ?? '').trim()),
  message: document.querySelector('#checkout-form [role="status"], #checkout-form .message, [aria-live]')?.textContent?.trim() ?? null,
  bodyHasTooMany: document.body.innerText.includes('Too many'),
  values: {
    name: document.querySelector('#name')?.value,
    email: document.querySelector('#email')?.value,
  },
}));

console.log('POSTS:', posts.length ? posts.join('\n') : 'NONE');
console.log('STATE:', JSON.stringify(state, null, 2));
await browser.close();
