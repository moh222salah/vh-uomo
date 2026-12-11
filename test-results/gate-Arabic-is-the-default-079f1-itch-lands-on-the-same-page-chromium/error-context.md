# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gate.spec.ts >> Arabic is the default, /en is the English page, and the switch lands on the same page
- Location: e2e/gate.spec.ts:8:1

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/en\/product\/ashraf-two-piece-suit/
Received string:  "http://127.0.0.1:3010/%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC/ashraf-two-piece-suit"
Timeout: 20000ms

Call log:
  - Expect "toHaveURL" with timeout 20000ms
    - locator resolved to <html lang="ar" dir="rtl" class="dLbJOa_variable h9uxqW_variable _4NIlmG_variable">…</html>
    42 × unexpected value "http://127.0.0.1:3010/%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC/ashraf-two-piece-suit"
       - locator resolved to <html lang="en" dir="ltr" class="dLbJOa_variable h9uxqW_variable _4NIlmG_variable">…</html>
    - unexpected value "http://127.0.0.1:3010/%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC/ashraf-two-piece-suit"

```

```yaml
- link "Skip to content":
  - /url: "#main"
- banner:
  - link "VH Uomo":
    - /url: /
  - navigation:
    - link "Collections":
      - /url: /المجموعات
    - link "Atelier":
      - /url: /الأتيليه
    - link "VH Prive":
      - /url: /بريفيه
    - link "Returns":
      - /url: /الإرجاع
    - link "Account":
      - /url: /حسابي
  - button "العربية"
  - link "Cart 00":
    - /url: /السلة
- main:
  - navigation:
    - link "Collections":
      - /url: /المجموعات
    - text: /
    - link "Formal Suits":
      - /url: /المجموعات/formal-suits
  - img "A man wearing a navy single-breasted jacket with a white shirt open at the collar"
  - text: Vitale Barberis Canonico
  - heading "The Ashraf Two-Piece Suit" [level=1]
  - paragraph: EGP 28,500
  - paragraph: Demo piece
  - paragraph: Half-canvassed jacket, straight-leg trouser, cut in Super 120s navy.
  - text: Colour
  - button "Charcoal"
  - button "Midnight Navy"
  - text: Charcoal Size
  - button "46"
  - button "48"
  - button "50"
  - button "52"
  - button "54"
  - button "56"
  - paragraph: Only a few left · 1 in stock
  - text: Your cart
  - combobox "Your cart":
    - option "1" [selected]
  - text: EGP 28,500
  - button "Add to cart"
  - paragraph: "Our house cut: a soft Neapolitan shoulder, a suppressed waist and a trouser that breaks once. The jacket is half-canvassed so the line stays quiet from shoulder to shoe."
  - term: Fabric
  - definition: Vitale Barberis Canonico
  - term: Composition
  - definition: 100% Super 120s wool
  - term: Weight
  - definition: 260 g/m²
  - term: Season
  - definition: All season
  - link "What is real in this shop →":
    - /url: /المصدر
- contentinfo:
  - paragraph: VH UOMO
  - paragraph: Maison de tailleur · Cairo
  - paragraph: By appointment
  - link "wa.floatTitle ↗":
    - /url: https://wa.me/201000000000?text=wa.floatGeneral
  - text: Client services
  - list:
    - listitem:
      - link "Track your order":
        - /url: /حسابي
    - listitem:
      - link "Returns":
        - /url: /الإرجاع
    - listitem:
      - link "Atelier":
        - /url: /الأتيليه
    - listitem:
      - link "Collections":
        - /url: /المجموعات
  - text: VH Prive
  - paragraph: Membership by invitation. Early access to every drop, private fittings, and a discount that grows with the wardrobe.
  - link "Request membership →":
    - /url: /بريفيه
  - text: Contact
  - paragraph: The atelier is in Cairo, by appointment. The street address, telephone and email are published once the house approves them.
  - text: The house
  - paragraph: © 2026 VH Uomo. All rights reserved.
- complementary "واتساب المتجر":
  - link "تواصل مع المتجر على واتساب":
    - /url: https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%B9%D9%86%D8%AF%D9%8A%20%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20VH%20%D8%A3%D9%88%D9%85%D9%88.
- alert: The Ashraf Two-Piece Suit · VH Uomo
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * The language gate: Arabic is the public address of every page, English lives at /en, the
  5  |  * switch lands on the same page in the other language, and the rendered HTML declares both
  6  |  * languages to a search engine.
  7  |  */
  8  | test('Arabic is the default, /en is the English page, and the switch lands on the same page', async ({ page }) => {
  9  |   await page.goto('/product/ashraf-two-piece-suit', { waitUntil: 'commit' });
  10 |   await page.waitForSelector('h1');
  11 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  12 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  13 | 
  14 |   // Rendered alternates, read from the document rather than from a build-time string.
  15 |   await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
  16 |     'href',
  17 |     /\/en\/product\/ashraf-two-piece-suit$/,
  18 |   );
  19 |   await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(1);
  20 |   await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  21 |   await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /ashraf-two-piece-suit$/);
  22 |   expect(await page.locator('link[rel="canonical"]').getAttribute('href')).not.toContain('/en/');
  23 | 
  24 |   // The switch is a form; find it by its own submit button, not the first form on the page.
  25 |   await page.locator('header form button').first().click();
  26 |   await page.waitForLoadState('domcontentloaded');
> 27 |   await expect(page).toHaveURL(/\/en\/product\/ashraf-two-piece-suit/);
     |                      ^ Error: expect(page).toHaveURL(expected) failed
  28 |   await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  29 |   await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  30 |   await expect(page.locator('h1')).toContainText('Ashraf');
  31 | 
  32 |   // And back, to the Arabic address of the same page.
  33 |   await page.locator('header form button').first().click();
  34 |   await page.waitForLoadState('domcontentloaded');
  35 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  36 |   await expect(page).not.toHaveURL(/\/en\//);
  37 | });
  38 | 
```