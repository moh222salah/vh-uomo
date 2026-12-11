import puppeteer from 'puppeteer-core';

const BASE = process.env.E2E_BASE ?? 'http://localhost:3010';
const OUT = '/downloads/vh-shots';
const log = (...a) => console.log('[e2e]', ...a);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();

async function submitFormWith(selector) {
  await page.evaluate((sel) => document.querySelector(sel).requestSubmit(), selector);
}

async function waitPath(predicate) {
  await page.waitForFunction(predicate, { timeout: 25000 });
}

await page.setViewport({ width: 1440, height: 1000 });
await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/01-home-desktop.png', fullPage: true });
log('home', await page.title());

await page.goto(BASE + '/product/ashraf-two-piece-suit', { waitUntil: 'networkidle2' });
const buttons = await page.$$('form:has(input[name="variantId"]) button[type="button"]');
for (const b of buttons.slice(2)) {
  if (!(await b.evaluate((el) => el.disabled))) { await b.click(); break; }
}
await page.screenshot({ path: OUT + '/02-product-desktop.png', fullPage: true });
await submitFormWith('form:has(input[name="variantId"])');
await waitPath(() => location.pathname === '/cart');
log('cart url', page.url());
await page.screenshot({ path: OUT + '/03-cart-desktop.png', fullPage: true });

await page.goto(BASE + '/checkout', { waitUntil: 'networkidle2' });
await page.type('#name', 'Mohamed Salah');
await page.type('#phone', '01012345678');
await page.type('#email', 'moh222salah@gmail.com');
await page.type('#line1', '12 Abdel Khalek Tharwat, floor 3');
await page.type('#city', 'Downtown');
await page.screenshot({ path: OUT + '/04-checkout-desktop.png', fullPage: true });
await submitFormWith('form:has(input[name="paymentMethod"])');
await waitPath(() => location.pathname.startsWith('/checkout/success'));
log('order url', page.url());
await page.screenshot({ path: OUT + '/05-order-success.png', fullPage: true });

await page.goto(BASE + '/account/login', { waitUntil: 'networkidle2' });
// No default credential: this check signs in as a real account, so the values come from the
// environment or the run stops (delivery protocol, law 6).
const ownerEmail = process.env.OWNER_EMAIL ?? 'owner@vhuomo.example';
const ownerPassword = process.env.OWNER_PASSWORD;
if (!ownerPassword) throw new Error('OWNER_PASSWORD is not set. Export it, or use `npm run test:e2e`.');
await page.type('#email', ownerEmail);
await page.type('#password', ownerPassword);
await submitFormWith('form:has(input[name="password"])');
await waitPath(() => location.pathname === '/account');
log('login url', page.url());
await page.screenshot({ path: OUT + '/06-account-desktop.png', fullPage: true });

await page.goto(BASE + '/admin', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/07-admin-dashboard.png', fullPage: true });
await page.goto(BASE + '/admin/orders', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/08-admin-orders.png', fullPage: true });
await page.goto(BASE + '/admin/products', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/09-admin-products.png', fullPage: true });

await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/10-home-mobile.png', fullPage: true });
await page.goto(BASE + '/product/cairo-charcoal-flannel-suit', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/11-product-mobile.png', fullPage: true });
await page.goto(BASE + '/atelier', { waitUntil: 'networkidle2' });
await page.screenshot({ path: OUT + '/12-atelier-mobile.png', fullPage: true });

await page.setViewport({ width: 1440, height: 1000 });
await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
await submitFormWith('header form');
await page.waitForFunction(() => document.documentElement.dir === 'rtl', { timeout: 15000 }).catch(() => {});
log('dir', await page.evaluate(() => document.documentElement.dir));
await page.screenshot({ path: OUT + '/13-home-arabic-rtl.png', fullPage: true });

await browser.close();
log('done');
