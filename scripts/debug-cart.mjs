import puppeteer from 'puppeteer-core';
const BASE = 'http://localhost:3010';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await b.newPage();
let body = 'none';
page.on('response', async (r) => {
  if (r.request().method() === 'POST') {
    try { body = (await r.text()).slice(0, 1200); } catch (e) { body = 'unreadable'; }
  }
});
await page.setViewport({ width: 1280, height: 900 });
await page.goto(BASE + '/product/ashraf-two-piece-suit', { waitUntil: 'networkidle2' });
await page.click('form button[type="submit"]');
await new Promise((r) => setTimeout(r, 3000));
console.log('URL:', page.url());
console.log('RSC:', body);
await b.close();
