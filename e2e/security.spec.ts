import { test, expect, type Page } from '@playwright/test';

/**
 * The security clauses of the protocol, proven against the running server rather than read off
 * the source: RBAC is enforced on the server, the server validates what the browser would have
 * stopped, the security headers are really sent, and the session cookie carries its flags.
 *
 * The rate limiter is proven by the third journey test (eight wrong passwords then a lockout),
 * so it is not repeated here: a second limiter test would only spend the same window twice.
 */
const OWNER_EMAIL = process.env.E2E_OWNER_EMAIL ?? 'owner@vhuomo.example';
const OWNER_PASSWORD = process.env.E2E_OWNER_PASSWORD ?? 'ChangeMe!2026';

async function open(page: Page, path: string): Promise<void> {
  await page.goto(encodeURI(path), { waitUntil: 'commit' });
}

test('the console and the order export are closed to a visitor', async ({ request }) => {
  // The console answers on the internal path and on the Arabic path; the Arabic one is the
  // public address, so the visitor's request is redirected to it before the guard answers.
  // The chain is followed hop by hop and it must end on the sign-in page, never on the console.
  const chain: string[] = [];
  let url = '/console';
  let status = 0;
  for (let hop = 0; hop < 5; hop += 1) {
    const response = await request.get(url, { maxRedirects: 0 });
    status = response.status();
    chain.push(`${status} ${decodeURI(url)}`);
    const location = response.headers()['location'];
    if (!location || status < 300 || status >= 400) break;
    url = new URL(location, 'http://127.0.0.1').pathname;
  }
  expect(status, `the console ends on a page a visitor may see (${chain.join(' -> ')})`).toBe(200);
  expect(decodeURI(url), 'the visitor lands on the sign-in page').toContain('/حسابي/دخول');
  expect(chain.some((step) => decodeURI(step).includes('/حسابي/دخول')), 'the chain reaches the sign-in page').toBe(true);

  const exportResponse = await request.get('/admin/export/orders', { maxRedirects: 0 });
  expect([301, 302, 303, 307, 308], 'the CSV export is protected too').toContain(exportResponse.status());
  expect(exportResponse.headers()['content-type'] ?? '', 'no CSV is handed to a visitor').not.toContain('text/csv');
});

test('a signed-in customer cannot reach the console or the export', async ({ page, context }) => {
  await open(page, '/حسابي/تسجيل');
  await page.waitForSelector('#name');
  const email = `qa-customer-${Date.now()}@example.com`;
  await page.fill('#name', 'عميل الفحص');
  await page.fill('#email', email);
  await page.fill('#phone', '01011112222');
  await page.fill('#password', 'QaTest12345');
  await page.locator('form:has(#email) button[type="submit"]').click();
  await page.waitForTimeout(2500);

  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name === 'vh_session');
  expect(session, 'the customer is really signed in before the console is tried').toBeTruthy();

  await page.goto(encodeURI('/الإدارة'), { waitUntil: 'commit' });
  await page.waitForTimeout(500);
  const body = await page.evaluate(() => document.body.innerText);
  expect(decodeURI(page.url()), 'a customer is sent away from the console').not.toMatch(/\/الإدارة$/);
  expect(body, 'no console navigation is rendered for a customer').not.toContain('لوحة القيادة');

  const exportResponse = await context.request.get('/admin/export/orders', { maxRedirects: 0 });
  expect([301, 302, 303, 307, 308], 'the export redirects a customer').toContain(exportResponse.status());
  expect(exportResponse.headers()['content-type'] ?? '').not.toContain('text/csv');
});

test('the server rejects a checkout the browser would have stopped', async ({ page }) => {
  // A real cart, built the way a client builds one.
  await open(page, '/المنتج/ashraf-two-piece-suit');
  const form = page.locator('form:has(input[name="variantId"])');
  await form.waitFor({ state: 'attached' });
  const sizes = form.locator('button[type="button"][data-selected]:not(.swatch)');
  const count = await sizes.count();
  for (let index = 0; index < count; index += 1) {
    const button = sizes.nth(index);
    if (!(await button.isDisabled())) {
      await button.click();
      break;
    }
  }
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/cart|%D8%A7%D9%84%D8%B3%D9%84%D8%A9/);

  await open(page, '/الدفع');
  await page.waitForSelector('#checkout-form');

  // Strip the browser's own guards: what is left is the server's validation, which is the only
  // one that counts. A client-side rule is a convenience, never a defence.
  // Wait for React to hydrate first: stripping the attributes before hydration lets React put
  // them straight back, the browser then blocks the submit, no request is made, and the test
  // reads that silence as "the server accepted it". noValidate turns constraint validation off
  // at the form level, which React does not manage, so it cannot be undone by a re-render.
  await page.waitForFunction(() => {
    const button = document.querySelector('#checkout-form button[type="submit"]');
    return !!button && !button.hasAttribute('disabled');
  });
  await page.evaluate(() => {
    const form = document.querySelector('#checkout-form');
    if (form instanceof HTMLFormElement) form.noValidate = true;
    for (const el of Array.from(
      document.querySelectorAll('#checkout-form input, #checkout-form select, #checkout-form textarea'),
    )) {
      el.removeAttribute('required');
      el.removeAttribute('minlength');
      el.removeAttribute('pattern');
      if (el instanceof HTMLInputElement && el.type === 'email') el.type = 'text';
    }
  });

  // Prove the submission actually leaves the browser; otherwise this test proves nothing.
  const submitted = page.waitForRequest(
    (request) => request.method() === 'POST' && request.url().includes(encodeURI('/الدفع')),
    { timeout: 15000 },
  );

  await page.fill('#name', 'ab');
  await page.fill('#phone', '123');
  await page.fill('#email', 'not-an-email');
  await page.fill('#line1', 'abc');
  await page.fill('#city', 'x');
  await page.locator('#checkout-form button[type="submit"]').click();
  await submitted;
  await page.waitForTimeout(2500);

  expect(page.url(), 'no order was placed').not.toContain('%D8%AA%D9%85');
  const errors = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.error')).map((el) => (el.textContent ?? '').trim()),
  );
  expect(errors.length, 'the server answered with its own field errors').toBeGreaterThan(0);
  expect(errors.join(' | '), 'the server checked the email, the name, the phone and the address itself').toMatch(
    /valid email|full name|Egyptian mobile|street address/i,
  );
});

test('security headers and the session cookie are set', async ({ page, request }) => {
  const response = await request.get('/');
  const headers = response.headers();
  expect(headers['x-content-type-options'], 'nosniff').toBe('nosniff');
  expect(headers['x-frame-options'], 'framing denied').toBe('DENY');
  expect(headers['referrer-policy'], 'referrer policy').toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy'] ?? '', 'permissions policy').toContain('camera=()');
  expect(headers['strict-transport-security'] ?? '', 'HSTS').toContain('max-age=');
  expect(headers['x-powered-by'], 'no framework banner').toBeUndefined();

  if (!headers['content-security-policy']) {
    console.log('note: no Content-Security-Policy header on the storefront');
  }

  await open(page, '/حسابي/دخول');
  await page.waitForSelector('#email');
  await page.fill('#email', OWNER_EMAIL);
  await page.fill('#password', OWNER_PASSWORD);
  await page.locator('form:has(#email) button[type="submit"]').click();
  await page.waitForTimeout(2000);

  const session = (await page.context().cookies()).find((cookie) => cookie.name === 'vh_session');
  expect(session, 'the owner holds a session cookie').toBeTruthy();
  expect(session?.httpOnly, 'the session cookie is HttpOnly').toBe(true);
  expect(session?.sameSite, 'the session cookie is SameSite').toBe('Lax');
  expect(session?.path, 'the session cookie is scoped to the site').toBe('/');
  // `next start` runs with NODE_ENV=production, so the cookie must carry Secure even locally.
  expect(session?.secure, 'the session cookie is Secure').toBe(true);
});
