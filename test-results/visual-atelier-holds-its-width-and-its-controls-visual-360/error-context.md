# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual.spec.ts >> atelier holds its width and its controls
- Location: e2e/visual.spec.ts:131:3

# Error details

```
Error: atelier @360px keeps every control at least 44px tall

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 14

- Array []
+ Array [
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+   "input.sr-only \"\" = 85x39",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "تخطَّ إلى المحتوى" [ref=e2] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e3]:
    - generic [ref=e4]:
      - link "VH Uomo" [ref=e5] [cursor=pointer]:
        - /url: /
        - generic [ref=e6]: VH
      - generic [ref=e7]:
        - button "English" [ref=e9]
        - link "السلة 00" [ref=e10] [cursor=pointer]:
          - /url: /%D8%A7%D9%84%D8%B3%D9%84%D8%A9
          - generic [ref=e11]: السلة
          - generic [ref=e12]: "00"
    - group [ref=e13]:
      - generic "القائمة" [ref=e14] [cursor=pointer]
  - main [ref=e19]:
    - generic [ref=e21]:
      - generic [ref=e22]:
        - paragraph [ref=e23]: الأتيليه
        - heading "احجز الأتيليه" [level=1] [ref=e24]
        - paragraph [ref=e25]: القياسات من الأحد إلى الخميس، ١١:٠٠ إلى ٢٠:٠٠، في وسط القاهرة. كل موعد يستقبل عميلين.
        - list [ref=e26]:
          - listitem [ref=e27]: · المقاسات تُؤخذ مرة، والباترون الورقي يُحفظ في الملف
          - listitem [ref=e28]: · ثلاث بروفات مع كل قطعة
          - listitem [ref=e29]: · الأتيليه مغلق أيام الجمعة.
        - generic [ref=e30]:
          - img "ورشة خياطة ببدل مكتملة معروضة وطاولة قص وأثواب ملفوفة" [ref=e32]
          - img "خيّاطان يقيسان جاكيت على عميل داخل الأتيليه" [ref=e34]
          - img "أثواب بدل وأنماط ورقية على أرفف أتيليه خياطة" [ref=e36]
      - generic [ref=e38]:
        - generic [ref=e39]:
          - generic [ref=e40]:
            - generic [ref=e41]: الاسم بالكامل
            - textbox "الاسم بالكامل" [required] [ref=e42]
          - generic [ref=e43]:
            - generic [ref=e44]: الموبايل
            - textbox "الموبايل" [required] [ref=e45]:
              - /placeholder: "01012345678"
          - generic [ref=e46]:
            - generic [ref=e47]: البريد الإلكتروني
            - textbox "البريد الإلكتروني" [required] [ref=e48]
          - generic [ref=e49]:
            - generic [ref=e50]: نوع الموعد
            - combobox "نوع الموعد" [ref=e51]:
              - option "قياس" [selected]
              - option "استشارة"
          - generic [ref=e52]:
            - generic [ref=e53]: التاريخ
            - combobox "التاريخ" [ref=e54]:
              - option "2026-12-13" [selected]
              - option "2026-12-14"
              - option "2026-12-15"
              - option "2026-12-16"
              - option "2026-12-17"
              - option "2026-12-19"
              - option "2026-12-20"
              - option "2026-12-21"
              - option "2026-12-22"
              - option "2026-12-23"
              - option "2026-12-24"
              - option "2026-12-26"
              - option "2026-12-27"
              - option "2026-12-28"
              - option "2026-12-29"
              - option "2026-12-30"
              - option "2026-12-31"
        - generic [ref=e55]:
          - generic [ref=e56]: الوقت
          - generic [ref=e57]:
            - generic [ref=e58] [cursor=pointer]:
              - radio "11:00" [ref=e59]
              - text: 11:00
            - generic [ref=e60] [cursor=pointer]:
              - radio "11:45" [ref=e61]
              - text: 11:45
            - generic [ref=e62] [cursor=pointer]:
              - radio "12:30" [ref=e63]
              - text: 12:30
            - generic [ref=e64] [cursor=pointer]:
              - radio "13:15" [ref=e65]
              - text: 13:15
            - generic [ref=e66] [cursor=pointer]:
              - radio "14:00" [ref=e67]
              - text: 14:00
            - generic [ref=e68] [cursor=pointer]:
              - radio "15:00" [ref=e69]
              - text: 15:00
            - generic [ref=e70] [cursor=pointer]:
              - radio "15:45" [ref=e71]
              - text: 15:45
            - generic [ref=e72] [cursor=pointer]:
              - radio "16:30" [ref=e73]
              - text: 16:30
            - generic [ref=e74] [cursor=pointer]:
              - radio "17:15" [ref=e75]
              - text: 17:15
            - generic [ref=e76] [cursor=pointer]:
              - radio "18:00" [ref=e77]
              - text: 18:00
            - generic [ref=e78] [cursor=pointer]:
              - radio "18:45" [ref=e79]
              - text: 18:45
            - generic [ref=e80] [cursor=pointer]:
              - radio "19:30" [ref=e81]
              - text: 19:30
        - generic [ref=e82]:
          - generic [ref=e83]: ملاحظات للأتيليه
          - textbox "ملاحظات للأتيليه" [ref=e84]
        - button "اطلب الموعد" [ref=e85]
  - contentinfo [ref=e86]:
    - generic [ref=e87]:
      - generic [ref=e88]:
        - paragraph [ref=e89]: VH UOMO
        - generic [ref=e90]:
          - paragraph [ref=e91]: بيت الخياطة · القاهرة
          - paragraph [ref=e92]: Downtown Cairoالأحد إلى الخميس، ١١:٠٠ – ٢٠:٠٠
          - link "wa.floatTitle ↗" [ref=e93] [cursor=pointer]:
            - /url: https://wa.me/201000000000?text=wa.floatGeneral
      - generic [ref=e94]:
        - generic [ref=e95]:
          - generic [ref=e96]: خدمة العملاء
          - list [ref=e97]:
            - listitem [ref=e98]:
              - link "تتبع طلبك" [ref=e99] [cursor=pointer]:
                - /url: /%D8%AD%D8%B3%D8%A7%D8%A8%D9%8A
            - listitem [ref=e100]:
              - link "الإرجاع" [ref=e101] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D8%A5%D8%B1%D8%AC%D8%A7%D8%B9
            - listitem [ref=e102]:
              - link "الأتيليه" [ref=e103] [cursor=pointer]:
                - /url: ""
            - listitem [ref=e104]:
              - link "المجموعات" [ref=e105] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
        - generic [ref=e106]:
          - generic [ref=e107]: VH بريفيه
          - paragraph [ref=e108]: العضوية بالدعوة. أولوية في كل مجموعة، وقياسات خاصة، وخصم يكبر مع خزانتك.
          - link "اطلب العضوية →" [ref=e109] [cursor=pointer]:
            - /url: /%D8%A8%D8%B1%D9%8A%D9%81%D9%8A%D9%87
        - generic [ref=e110]:
          - generic [ref=e111]: التواصل
          - paragraph [ref=e112]: care@vhuomo.example+20 2 2574 0000
        - generic [ref=e113]:
          - generic [ref=e114]: البيت
          - paragraph [ref=e115]: © 2026 VH Uomo. جميع الحقوق محفوظة.
  - complementary "واتساب المتجر" [ref=e116]:
    - link "تواصل مع المتجر على واتساب" [ref=e117] [cursor=pointer]:
      - /url: https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%B9%D9%86%D8%AF%D9%8A%20%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20VH%20%D8%A3%D9%88%D9%85%D9%88.
  - alert [ref=e121]
```

# Test source

```ts
  57  |   smallControls: string[];
  58  |   narrowIconControls: string[];
  59  |   inlineLinks: string[];
  60  |   unlabelledImages: string[];
  61  | }
  62  | 
  63  | async function measure(page: Page): Promise<Measurement> {
  64  |   return page.evaluate(() => {
  65  |     const label = (el: Element): string => {
  66  |       const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 34);
  67  |       return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : ''} "${text}"`;
  68  |     };
  69  |     const visible = (el: Element): boolean => {
  70  |       const style = getComputedStyle(el);
  71  |       if (style.visibility === 'hidden' || style.display === 'none') return false;
  72  |       const rect = el.getBoundingClientRect();
  73  |       return rect.width > 0 && rect.height > 0;
  74  |     };
  75  |     const isInlineInProse = (el: Element): boolean =>
  76  |       el.tagName === 'A' && !!el.closest('p, li, .prose, footer nav, .footer-links');
  77  | 
  78  |     const primary = Array.from(
  79  |       document.querySelectorAll('button, input:not([type="hidden"]), select, textarea, [role="button"], a.btn, .btn, header a, .navlink'),
  80  |     ).filter(visible);
  81  |     // A control wrapped in a <label> is tapped through the label, so the label's box is the
  82  |     // target a thumb actually has to hit. A visually hidden radio inside a label is not a 1px
  83  |     // target: the label around it is the target.
  84  |     const targetOf = (el: Element): { width: number; height: number } => {
  85  |       const label = el.closest('label');
  86  |       if (label && el instanceof HTMLInputElement) {
  87  |         const box = label.getBoundingClientRect();
  88  |         return { width: box.width, height: box.height };
  89  |       }
  90  |       const box = el.getBoundingClientRect();
  91  |       return { width: box.width, height: box.height };
  92  |     };
  93  |     const links = Array.from(document.querySelectorAll('a')).filter(visible);
  94  | 
  95  |     const smallControls: string[] = [];
  96  |     const narrowIconControls: string[] = [];
  97  |     const inlineLinks: string[] = [];
  98  |     for (const el of primary) {
  99  |       const rect = targetOf(el);
  100 |       if (rect.height < 44) smallControls.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
  101 |       const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim();
  102 |       if (rect.width < 44 && text.length <= 2) narrowIconControls.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
  103 |     }
  104 |     for (const el of links) {
  105 |       if (primary.includes(el)) continue;
  106 |       const rect = el.getBoundingClientRect();
  107 |       if (rect.height < 44 || rect.width < 44) {
  108 |         if (isInlineInProse(el)) inlineLinks.push(`${label(el)} = ${Math.round(rect.width)}x${Math.round(rect.height)}`);
  109 |       }
  110 |     }
  111 | 
  112 |     const brokenImages = Array.from(document.images)
  113 |       .filter((img) => img.complete && img.naturalWidth === 0)
  114 |       .map((img) => img.currentSrc || img.src);
  115 |     const unlabelledImages = Array.from(document.images)
  116 |       .filter((img) => !img.getAttribute('alt') && img.getAttribute('aria-hidden') !== 'true' && !img.closest('[aria-hidden="true"]'))
  117 |       .map((img) => img.currentSrc || img.src);
  118 | 
  119 |     return {
  120 |       overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  121 |       brokenImages,
  122 |       smallControls,
  123 |       narrowIconControls,
  124 |       inlineLinks,
  125 |       unlabelledImages,
  126 |     };
  127 |   });
  128 | }
  129 | 
  130 | for (const target of PAGES) {
  131 |   test(`${target.name} holds its width and its controls`, async ({ page }) => {
  132 |     const width = page.viewportSize()?.width ?? 0;
  133 |     const consoleErrors: string[] = [];
  134 |     const failedRequests: string[] = [];
  135 |     page.on('console', (message) => {
  136 |       if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200));
  137 |     });
  138 |     page.on('requestfailed', (request) => failedRequests.push(`failed ${request.url().slice(-70)} ${request.failure()?.errorText ?? ''}`));
  139 |     page.on('response', (response) => {
  140 |       if (response.status() >= 400 && !response.url().includes('favicon')) failedRequests.push(`${response.status()} ${response.url().slice(-70)}`);
  141 |     });
  142 | 
  143 |     const response = await page.goto(encodeURI(target.path), { waitUntil: 'domcontentloaded' });
  144 |     expect(response?.status(), `${target.name} answers with the expected status`).toBe(target.status ?? 200);
  145 |     await settle(page);
  146 |     await page.screenshot({ path: `${OUT}/${target.name}-${width}.png`, fullPage: true, animations: 'disabled', caret: 'hide' });
  147 | 
  148 |     const found = await measure(page);
  149 |     console.log(
  150 |       `[${target.name} @${width}] overflow=${found.overflow} brokenImages=${found.brokenImages.length} smallControls=${found.smallControls.length} inlineLinksUnder44=${found.inlineLinks.length}`,
  151 |     );
  152 |     if (found.inlineLinks.length > 0) console.log(`[${target.name} @${width}] inline links under 44: ${found.inlineLinks.join(' | ')}`);
  153 | 
  154 |     expect(found.overflow, `${target.name} @${width}px does not scroll sideways`).toBeLessThanOrEqual(1);
  155 |     expect(found.brokenImages, `${target.name} @${width}px has no image that failed to render`).toEqual([]);
  156 |     expect(found.unlabelledImages, `${target.name} @${width}px labels every image`).toEqual([]);
> 157 |     expect(found.smallControls, `${target.name} @${width}px keeps every control at least 44px tall`).toEqual([]);
      |                                                                                                      ^ Error: atelier @360px keeps every control at least 44px tall
  158 |     expect(found.narrowIconControls, `${target.name} @${width}px keeps icon-only controls at least 44px wide`).toEqual([]);
  159 |     // The 404 page legitimately answers 404 and the browser logs that as a console error, so
  160 |     // both the console and the request assertions only apply to the pages that must answer 200.
  161 |     if (!target.status) {
  162 |       expect(consoleErrors, `${target.name} @${width}px logs no console error`).toEqual([]);
  163 |       expect(failedRequests, `${target.name} @${width}px loads every request`).toEqual([]);
  164 |     }
  165 |   });
  166 | }
  167 | 
```