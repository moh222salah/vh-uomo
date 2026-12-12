// Verifies the deployed site end to end: renders, adds to cart, places a real order, shows it in the admin.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'https://vh-uomo.vercel.app';
const OUT = process.env.SHOT_DIR ?? '/downloads/vh-live-shots';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const log = (...a) => console.log(...a);
const shot = async (name) => { await page.screenshot({ path: `${OUT}/${name}.png` }); log('shot', name); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

log('== home');
await page.goto(BASE, { waitUntil: 'networkidle2' });
const homeTitle = await page.title();
log('title:', homeTitle);
await shot('01-live-home');

log('== product');
await page.goto(`${BASE}/product/ashraf-two-piece-suit`, { waitUntil: 'networkidle2' });
await shot('02-live-product');
const sizeButtons = await page.$$('form:has(input[name="variantId"]) button[type="button"]');
for (const b of sizeButtons.slice(2)) {
  if (!(await b.evaluate((el) => el.disabled))) { await b.click(); break; }
}
await page.evaluate(() => document.querySelector('form:has(input[name="variantId"])').requestSubmit());
await page.waitForFunction(() => location.pathname === '/cart', { timeout: 25000 });
await wait(800);
log('after add, url:', page.url());

log('== cart');
await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle2' });
await shot('03-live-cart');
const cartText = await page.evaluate(() => document.body.innerText);
if (/empty|EMPTY/i.test(cartText) && !/Ashraf/i.test(cartText)) throw new Error('cart looks empty after adding');

log('== checkout');
await page.goto(`${BASE}/checkout`, { waitUntil: 'networkidle2' });
await page.type('#name', 'Live Deploy Check');
await page.type('#phone', '01099998888');
await page.type('#email', 'live.check@vhuomo.example');
await page.type('#line1', '12 Abdel Khalek Tharwat, Apt 4');
await page.type('#city', 'Cairo');
await shot('04-live-checkout');
await page.evaluate(() => document.querySelector('form:has(#name)').requestSubmit());
try {
  await page.waitForFunction(() => /checkout\/success|order/i.test(location.pathname), { timeout: 30000 });
} catch (error) {
  log('checkout did not navigate; url =', page.url());
  log('page text:', (await page.evaluate(() => document.body.innerText)).slice(0, 1200));
  await shot('04b-checkout-stuck');
  throw error;
}
await wait(1500);
const successUrl = page.url();
log('order placed at:', successUrl);
await shot('05-live-order-success');
const orderText = await page.evaluate(() => document.body.innerText);
const match = orderText.match(/VH-\d{8}-[A-Z0-9]{4}/);
log('order number:', match ? match[0] : 'NOT FOUND');
if (!match) throw new Error('no order number on the success page');

log('== admin');
await page.goto(`${BASE}/account/login`, { waitUntil: 'networkidle2' });
const adminEmail = process.env.ADMIN_EMAIL ?? 'owner@vhuomo.example';
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminPassword) throw new Error('ADMIN_PASSWORD is not set: this check signs in as the owner, so there is no default.');
await page.type('#email', adminEmail);
await page.type('#password', adminPassword);
const loginBtn = await page.$('form button[type=submit]');
await loginBtn.click();
await wait(3000);
log('after login, url:', page.url());
await page.goto(`${BASE}/admin/orders`, { waitUntil: 'networkidle2' });
await shot('06-live-admin-orders');
const adminText = await page.evaluate(() => document.body.innerText);
log('admin shows the order:', adminText.includes(match[0]));
if (!adminText.includes(match[0])) throw new Error('order missing from admin');

await browser.close();
log(JSON.stringify({ base: BASE, title: homeTitle, orderNumber: match[0], successUrl }));
