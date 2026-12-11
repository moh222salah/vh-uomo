import { test, expect, type Page } from '@playwright/test';

/**
 * The mandatory journey from the delivery protocol, run against a real server and a real
 * Postgres database: piece -> size and colour -> cart -> checkout -> order and confirmation,
 * the owner confirming that order in the console, and an atelier booking.
 *
 * The database must be seeded (SEED_DEMO=true) and the owner account must exist. The owner
 * credentials come from E2E_OWNER_EMAIL / E2E_OWNER_PASSWORD, the same values the seed reads.
 */
const OWNER_EMAIL = process.env.E2E_OWNER_EMAIL ?? 'owner@vhuomo.example';
const OWNER_PASSWORD = process.env.E2E_OWNER_PASSWORD ?? 'ChangeMe!2026';

const ar = (path: string) => encodeURI(path);

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto(ar('/حسابي/دخول'), { waitUntil: 'domcontentloaded' });
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.locator('form button[type="submit"]').first().click();
}

test.describe.configure({ mode: 'serial' });

test('a client orders a piece and the owner confirms it', async ({ page, context }) => {
  // 1. The storefront answers in Arabic, right to left.
  console.log('step: home');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // 2. Home -> collections.
  console.log('step: home->collections');
  await page.locator('a[href="/المجموعات"]').first().click();
  await expect(page).toHaveURL(/collections|%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA/);

  // 3. A piece, with its size and colour controls.
  console.log('step: product');
  await page.goto(ar('/المنتج/ashraf-two-piece-suit'), { waitUntil: 'domcontentloaded' });
  await expect(page.locator('form:has(input[name="variantId"])')).toBeVisible();

  // Pick the first size that is actually in stock, the way a client would.
  const sizeButtons = page.locator('form:has(input[name="variantId"]) button[type="button"][data-selected]');
  const sizeCount = await sizeButtons.count();
  for (let i = 0; i < sizeCount; i += 1) {
    const button = sizeButtons.nth(i);
    if (!(await button.isDisabled())) {
      await button.click();
      break;
    }
  }

  // 4. Add to cart.
  console.log('step: add to cart');
  await page.locator('form:has(input[name="variantId"]) button[type="submit"]').click();
  await expect(page).toHaveURL(/cart|%D8%A7%D9%84%D8%B3%D9%84%D8%A9/);
  await expect(page.locator('text=/المجموع|الإجمالي|subtotal|total/i').first()).toBeVisible();

  // 5. Cart -> checkout.
  console.log('step: cart->checkout');
  await page.locator('a[href="/الدفع"]').first().click();
  await expect(page.locator('#checkout-form')).toBeVisible();

  // 6. Checkout: real address fields, cash on delivery, submit.
  console.log('step: fill checkout');
  await page.fill('#name', 'عميل الاختبار');
  await page.fill('#phone', '01012345678');
  await page.fill('#email', `e2e-${Date.now()}@example.com`);
  await page.fill('#line1', '12 شارع الاختبار، الدور الرابع');
  await page.fill('#city', 'القاهرة');
  await page.selectOption('#governorate', 'Cairo');
  console.log('step: submit order');
  await page.locator('#checkout-form button[type="submit"]').click();

  // 7. The order is really written: a confirmation page carrying its order number.
  await expect(page).toHaveURL(/success|%D8%A7%D9%84%D8%AF%D9%81%D8%B9/);
  const heading = page.locator('h1');
  await expect(heading).toBeVisible();
  const orderNumber = (await heading.innerText()).match(/VH-[0-9]{8}-[A-Z0-9]{4}/)?.[0];
  expect(orderNumber, 'the confirmation page shows the order number').toBeTruthy();

  // 8. The owner signs in and confirms the order in the console.
  console.log('step: owner sign-in', orderNumber);
  const console_ = await context.newPage();
  await signIn(console_, OWNER_EMAIL, OWNER_PASSWORD);
  await expect(console_).toHaveURL(/account|%D8%AD%D8%B3%D8%A7%D8%A8%D9%8A/);

  console.log('step: console order page');
  await console_.goto(ar(`/الإدارة/الطلبات/${orderNumber}`), { waitUntil: 'domcontentloaded' });
  const confirmButton = console_.locator('form:has(input[name="status"][value="confirmed"]) button[type="submit"]');
  await expect(confirmButton).toBeVisible();
  console.log('step: confirm');
  await confirmButton.click();

  // The detail page only prints this line from the audit trail, so it proves the write landed.
  await expect(console_.getByText(/تم التأكيد بواسطة/)).toBeVisible();
  await console_.close();
});

test('a client books an atelier appointment', async ({ page }) => {
  await page.goto(ar('/الأتيليه'), { waitUntil: 'domcontentloaded' });
  await page.fill('#name', 'عميل الأتيليه');
  await page.fill('#phone', '01098765432');
  await page.fill('#email', `atelier-${Date.now()}@example.com`);

  // The first day that still has an open slot, then its first open time.
  const slot = page.locator('input[name="slot"]:not([disabled])').first();
  await expect(slot).toBeAttached();
  await slot.locator('xpath=ancestor::label[1]').click();

  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText(/Appointment requested|تم استلام طلب الموعد/)).toBeVisible();
});

test('repeated sign-in attempts are rate limited', async ({ page }) => {
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    await page.goto(ar('/حسابي/دخول'), { waitUntil: 'domcontentloaded' });
    await page.fill('#email', 'nobody@example.com');
    await page.fill('#password', `wrong-password-${attempt}`);
    await page.locator('form button[type="submit"]').first().click();
    await page.waitForLoadState('domcontentloaded');
  }
  await page.goto(ar('/حسابي/دخول'), { waitUntil: 'domcontentloaded' });
  await page.fill('#email', 'nobody@example.com');
  await page.fill('#password', 'wrong-password-9');
  await page.locator('form button[type="submit"]').first().click();
  await expect(page.getByText(/Too many attempts|محاولات كثيرة/)).toBeVisible();
});
