import { test, expect, type Page } from '@playwright/test';

/**
 * The mandatory journey from the delivery protocol, run against a real server and a real
 * Postgres database: piece -> size and colour -> cart -> checkout -> order and confirmation,
 * the owner confirming that order in the console, and an atelier booking.
 *
 * The database must be seeded (SEED_DEMO=true) and the owner account must exist. The owner
 * credentials come from E2E_OWNER_EMAIL / E2E_OWNER_PASSWORD, the same values the seed reads.
 *
 * Navigation waits for 'commit' and then for a specific element, never for 'load': the product
 * page keeps a WebGL canvas alive, so the load event is not a reliable signal there.
 */
const OWNER_EMAIL = process.env.E2E_OWNER_EMAIL ?? 'owner@vhuomo.example';
const OWNER_PASSWORD = process.env.E2E_OWNER_PASSWORD ?? 'ChangeMe!2026';

const ar = (path: string) => encodeURI(path);

async function open(page: Page, path: string): Promise<void> {
  await page.goto(ar(path), { waitUntil: 'commit' });
}

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await open(page, '/حسابي/دخول');
  await page.waitForSelector('#email');
  await page.fill('#email', email);
  await page.fill('#password', password);
  // Not the first submit button on the page: the language switch is a form too.
  await page.locator('form:has(#email) button[type="submit"]').click();
}

test.describe.configure({ mode: 'serial' });

test('a client orders a piece and the owner confirms it', async ({ page, context, baseURL }) => {
  // 1. The storefront answers in Arabic, right to left.
  await context.addCookies([{ name: 'vh_locale', value: 'ar', url: baseURL ?? 'http://127.0.0.1:3010' }]);
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // 2. Home -> collections, by clicking, the way a visitor moves.
  await page.locator('a[href="/المجموعات"]').first().click();
  await expect(page).toHaveURL(/collections|%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA/);

  // 3. A piece, with its size and colour controls.
  await open(page, '/المنتج/ashraf-two-piece-suit');
  const form = page.locator('form:has(input[name="variantId"])');
  await form.waitFor({ state: 'attached' });
  await expect(form.locator('button[type="submit"]')).toBeVisible();

  // Pick the first size that is actually in stock, the way a client would.
  const sizeButtons = form.locator('button[type="button"][data-selected]:not(.swatch)');
  const sizeCount = await sizeButtons.count();
  for (let i = 0; i < sizeCount; i += 1) {
    const button = sizeButtons.nth(i);
    if (!(await button.isDisabled())) {
      await button.click();
      break;
    }
  }

  // 4. Add to cart.
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/cart|%D8%A7%D9%84%D8%B3%D9%84%D8%A9/);
  await expect(page.locator('a[href="/الدفع"]').first()).toBeVisible();

  // 5. Cart -> checkout.
  await page.locator('a[href="/الدفع"]').first().click();
  await page.waitForSelector('#checkout-form');

  // 6. Checkout: real address fields, cash on delivery, submit.
  await page.fill('#name', 'عميل الاختبار');
  await page.fill('#phone', '01012345678');
  await page.fill('#email', `e2e-${Date.now()}@example.com`);
  await page.fill('#line1', '12 شارع الاختبار، الدور الرابع');
  await page.fill('#city', 'القاهرة');
  await page.selectOption('#governorate', 'Cairo');
  await page.locator('#checkout-form button[type="submit"]').click();

  // 7. The order is really written: a confirmation page carrying its order number.
  // /الدفع is also the checkout URL, so wait for the confirmation path itself, then for the
  // heading that carries the order number the database assigned.
  await expect(page).toHaveURL(/%D8%A7%D9%84%D8%AF%D9%81%D8%B9\/%D8%AA%D9%85\//);
  const heading = page.locator('h1');
  await expect(heading).toContainText(/VH-[0-9]{8}-[A-Z0-9]{4}/);
  const orderNumber = ((await heading.textContent()) ?? '').match(/VH-[0-9]{8}-[A-Z0-9]{4}/)?.[0];
  expect(orderNumber, 'the confirmation page shows the order number').toBeTruthy();

  // 8. The owner signs in and confirms the order in the console.
  const staff = await context.newPage();
  await signIn(staff, OWNER_EMAIL, OWNER_PASSWORD);
  await expect(staff).not.toHaveURL(/login|%D8%AF%D8%AE%D9%88%D9%84/);

  await open(staff, `/الإدارة/الطلبات/${orderNumber}`);
  const confirmButton = staff.locator('form:has(input[name="status"][value="confirmed"]) button[type="submit"]');
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  // The detail page only prints this line from the audit trail, so it proves the write landed.
  await expect(staff.getByText(/تم التأكيد بواسطة/)).toBeVisible();
  await staff.close();
});

test('a client books an atelier appointment', async ({ page }) => {
  await open(page, '/الأتيليه');
  await page.waitForSelector('#name');
  await page.fill('#name', 'عميل الأتيليه');
  await page.fill('#phone', '01098765432');
  await page.fill('#email', `atelier-${Date.now()}@example.com`);

  // The first day that still has an open slot, then its first open time.
  const slot = page.locator('input[name="slot"]:not([disabled])').first();
  await expect(slot).toBeAttached();
  await slot.check({ force: true });
  await expect(slot).toBeChecked();

  await page.locator('form:has(#name) button[type="submit"]').click();
  await expect(page.getByText(/Appointment requested|تم استلام طلب الموعد/)).toBeVisible();
});

test('repeated sign-in attempts are rate limited', async ({ page }) => {
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    await open(page, '/حسابي/دخول');
    await page.waitForSelector('#email');
    await page.fill('#email', 'nobody@example.com');
    await page.fill('#password', `wrong-password-${attempt}`);
    await page.locator('form:has(#email) button[type="submit"]').click();
    await page.waitForLoadState('domcontentloaded');
  }
  await open(page, '/حسابي/دخول');
  await page.waitForSelector('#email');
  await page.fill('#email', 'nobody@example.com');
  await page.fill('#password', 'wrong-password-9');
  await page.locator('form:has(#email) button[type="submit"]').click();
  await expect(page.getByText(/Too many attempts|محاولات كثيرة/)).toBeVisible();
});
