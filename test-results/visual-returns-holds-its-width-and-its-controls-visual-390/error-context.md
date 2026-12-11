# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual.spec.ts >> returns holds its width and its controls
- Location: e2e/visual.spec.ts:131:3

# Error details

```
Error: returns @390px keeps every control at least 44px tall

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "input.accent-brass \"\" = 74x43",
+   "input.accent-brass \"\" = 92x43",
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
      - paragraph [ref=e22]: خدمة العملاء
      - heading "الإرجاع والاستبدال" [level=1] [ref=e23]
      - paragraph [ref=e24]: "ترجع القطعة أو تستبدلها خلال ١٤ يومًا من استلامها، دون أن تذكر سببًا. هذه الصفحة تشرح المدة والحالات، وكيف تسجّل الطلب، وما يحدث بعده بالضبط، ومن يقوم بكل خطوة: الموقع أم شخص من الفريق."
      - region "المدة والحالات" [ref=e25]:
        - heading "المدة والحالات" [level=2] [ref=e26]
        - generic [ref=e27]:
          - generic [ref=e28]:
            - paragraph [ref=e29]: ١٤ يومًا
            - heading "إرجاع أو استبدال بدون سبب" [level=3] [ref=e30]
            - paragraph [ref=e31]: لأي قطعة جاهزة، من تاريخ استلامك لها، بلا حاجة لذكر سبب.
            - paragraph [ref=e32]: قانون حماية المستهلك ١٨١ لسنة ٢٠١٨، المادة ١٧
          - generic [ref=e33]:
            - paragraph [ref=e34]: ٣٠ يومًا
            - heading "عيب أو قطعة مخالفة للوصف" [level=3] [ref=e35]
            - paragraph [ref=e36]: إصلاح أو استبدال أو رد كامل للقيمة، بدون أي مصاريف عليك، من تاريخ الاستلام.
            - paragraph [ref=e37]: المادة ٢١
          - generic [ref=e38]:
            - paragraph [ref=e39]: استثناء
            - heading "التفصيل على المقاس" [level=3] [ref=e40]
            - paragraph [ref=e41]: القطعة المفصّلة على مقاسك لا تُرد ولا تُستبدل لأنها صُنعت بمواصفاتك، لكن أي عيب فيها يُصلح أو يُعاد تفصيله مجانًا.
            - paragraph [ref=e42]: المادة ١٧ بند ٤
      - region "شروط القطعة" [ref=e43]:
        - heading "شروط القطعة" [level=2] [ref=e44]
        - list [ref=e45]:
          - listitem [ref=e46]: "القطعة بحالتها التي وصلت بها: بعلاماتها، غير ملبوسة، غير مغسولة، وفي كيسها إن كان لها كيس."
          - listitem [ref=e47]: رقم الطلب من رسالة التأكيد على واتساب، والهاتف الذي اشتريت به.
          - listitem [ref=e48]: لو كانت القطعة هدية، يكفي رقم الطلب واسم المشتري.
        - heading "مصاريف الإرجاع" [level=3] [ref=e49]
        - paragraph [ref=e50]: على الدار إذا كانت القطعة معيبة أو مختلفة عن طلبك. وعلى العميل في حالة تغيير الرأي. نذكرها لك صريحة قبل الاستلام حتى لا تفاجأ.
      - region "كيف تسجّل الطلب" [ref=e51]:
        - heading "كيف تسجّل الطلب" [level=2] [ref=e52]
        - list [ref=e53]:
          - listitem [ref=e54]:
            - generic [aria-hidden] [ref=e55]: "01"
            - generic [ref=e56]:
              - heading "املأ النموذج" [level=3] [ref=e57]
              - paragraph [ref=e58]: برقم الطلب والهاتف الذي اشتريت به، وتأخذ رقمًا مرجعيًا فورًا.
          - listitem [ref=e59]:
            - generic [aria-hidden] [ref=e60]: "02"
            - generic [ref=e61]:
              - heading "نرد عليك على واتساب" [level=3] [ref=e62]
              - paragraph [ref=e63]: شخص من الفريق يرد على نفس الرقم خلال يوم عمل واحد ويؤكد التفاصيل.
          - listitem [ref=e64]:
            - generic [aria-hidden] [ref=e65]: "03"
            - generic [ref=e66]:
              - heading "نستلم القطعة" [level=3] [ref=e67]
              - paragraph [ref=e68]: نتفق معك على ميعاد لاستلامها من عنوانك، أو تسليمها في الأتيليه.
          - listitem [ref=e69]:
            - generic [aria-hidden] [ref=e70]: "04"
            - generic [ref=e71]:
              - heading "الفحص ثم الاستبدال أو رد القيمة" [level=3] [ref=e72]
              - paragraph [ref=e73]: بعد وصول القطعة وفحصها نُكمل الاستبدال أو نرد القيمة بالطريقة التي تتفق عليها.
      - region "ماذا يحدث لحالة طلبك" [ref=e74]:
        - heading "ماذا يحدث لحالة طلبك" [level=2] [ref=e75]
        - paragraph [ref=e76]: طلبك يبقى بحالته الحالية — عادةً «تم التسليم» — بعد إرسال طلب الإرجاع. الموقع لا يغيّر حالة الطلب ولا يزيد المخزون تلقائيًا؛ الفريق يحدّث الحالة بعد استلام القطعة وفحصها. تسجيل الطلب ليس موافقة عليه.
        - paragraph [ref=e77]: المدة تُحسب من تاريخ استلامك للقطعة. الموقع لا يعرف تاريخ الاستلام بالضبط لأن التوصيل يُنسَّق على واتساب، فيستخدم تاريخ الطلب تقديرًا، والفريق يتحقق من التاريخ الفعلي عند المراجعة. لو كان الاستلام متأخرًا عن تاريخ الطلب، اكتب ذلك في الملاحظات.
      - region "ما هو تلقائي وما يقوم به شخص" [ref=e78]:
        - heading "ما هو تلقائي وما يقوم به شخص" [level=2] [ref=e79]
        - paragraph [ref=e80]: هذا الجدول هو الحد الفاصل بين الموقع والفريق، حتى تعرف ما تنتظره ومن تنتظره.
        - table "ما هو تلقائي وما يقوم به شخص" [ref=e81]:
          - caption [ref=e82]: ما هو تلقائي وما يقوم به شخص
          - rowgroup [ref=e83]:
            - row [ref=e84]:
              - columnheader "الخطوة" [ref=e85]
              - columnheader "من يقوم بها" [ref=e86]
          - rowgroup [ref=e87]:
            - row [ref=e88]:
              - cell "تسجيل الطلب وحفظه برقم مرجعي" [ref=e89]
              - cell "تلقائي تلقائي، فور الإرسال" [ref=e90]:
                - generic [ref=e91]: تلقائي
                - generic [ref=e92]: تلقائي، فور الإرسال
            - row [ref=e93]:
              - cell "الرد عليك على واتساب" [ref=e94]
              - cell "بيد شخص شخص من الفريق، خلال يوم عمل واحد" [ref=e95]:
                - generic [ref=e96]: بيد شخص
                - generic [ref=e97]: شخص من الفريق، خلال يوم عمل واحد
            - row [ref=e98]:
              - cell "الموافقة على الإرجاع أو رفضه" [ref=e99]
              - cell "بيد شخص شخص من الفريق" [ref=e100]:
                - generic [ref=e101]: بيد شخص
                - generic [ref=e102]: شخص من الفريق
            - row [ref=e103]:
              - cell "ترتيب استلام القطعة" [ref=e104]
              - cell "بيد شخص شخص من الفريق" [ref=e105]:
                - generic [ref=e106]: بيد شخص
                - generic [ref=e107]: شخص من الفريق
            - row [ref=e108]:
              - cell "فحص القطعة" [ref=e109]
              - cell "بيد شخص شخص من الفريق" [ref=e110]:
                - generic [ref=e111]: بيد شخص
                - generic [ref=e112]: شخص من الفريق
            - row [ref=e113]:
              - cell "الاستبدال أو رد القيمة" [ref=e114]
              - cell "بيد شخص شخص من الفريق — الدفع الإلكتروني غير مفعّل بعد، فيُرد نقدًا أو تحويلًا بنكيًا أو محفظة، بالاتفاق معك" [ref=e115]:
                - generic [ref=e116]: بيد شخص
                - generic [ref=e117]: شخص من الفريق — الدفع الإلكتروني غير مفعّل بعد، فيُرد نقدًا أو تحويلًا بنكيًا أو محفظة، بالاتفاق معك
            - row [ref=e118]:
              - cell "تحديث حالة الطلب في النظام" [ref=e119]
              - cell "بيد شخص شخص من الفريق" [ref=e120]:
                - generic [ref=e121]: بيد شخص
                - generic [ref=e122]: شخص من الفريق
        - heading "ما لا يفعله الموقع الآن" [level=3] [ref=e123]
        - list [ref=e124]:
          - listitem [ref=e125]: لا يوجد رد تلقائي للمبلغ.
          - listitem [ref=e126]: لا يمكن جدولة استلام القطعة من الموقع.
          - listitem [ref=e127]: لا يوجد تتبّع لحظي لطلب الإرجاع؛ النموذج أدناه يعرض الحالة المسجّلة فقط.
      - region "سجّل طلب إرجاع أو استبدال" [ref=e128]:
        - heading "سجّل طلب إرجاع أو استبدال" [level=2] [ref=e129]
        - paragraph [ref=e130]: كل ما تكتبه هنا يُحفظ كطلب للفريق. لا خصم ولا رد تلقائي في أي خطوة.
        - generic [ref=e131]:
          - generic [ref=e133]:
            - generic [ref=e134]:
              - generic [ref=e135]: رقم الطلب
              - textbox "رقم الطلب" [required] [ref=e136]:
                - /placeholder: VH-20261209-A1B2
              - paragraph [ref=e137]: "كما وصل في رسالة التأكيد، مثال: VH-20261209-A1B2"
            - generic [ref=e138]:
              - generic [ref=e139]: الهاتف الذي طلبت به
              - textbox "الهاتف الذي طلبت به" [required] [ref=e140]:
                - /placeholder: "01012345678"
              - paragraph [ref=e141]: "مثال: 01012345678"
            - group "نوع الطلب" [ref=e142]:
              - generic [ref=e144]:
                - generic [ref=e145] [cursor=pointer]:
                  - radio "إرجاع" [checked] [ref=e146]
                  - generic [ref=e147]: إرجاع
                - generic [ref=e148] [cursor=pointer]:
                  - radio "استبدال" [ref=e149]
                  - generic [ref=e150]: استبدال
            - generic [ref=e151]:
              - generic [ref=e152]: السبب
              - combobox "السبب" [required] [ref=e153]:
                - option "المقاس غير مناسب" [selected]
                - option "القصة غير مناسبة"
                - option "اللون مختلف عن الصورة"
                - option "عيب في القطعة"
                - option "وصلتني قطعة مختلفة"
                - option "غيرت رأيي"
                - option "سبب آخر"
            - generic [ref=e154]:
              - generic [ref=e155]: أي القطع؟
              - textbox "أي القطع؟" [ref=e156]:
                - /placeholder: "اسم القطعة أو المقاس، مثال: بدلة أشرف — مقاس ٥٠ كحلي"
            - generic [ref=e157]:
              - generic [ref=e158]: ملاحظات
              - textbox "ملاحظات" [ref=e159]:
                - /placeholder: "أي شيء يساعد الفريق: تاريخ الاستلام، عيب لاحظته، ميعاد يناسبك للاستلام"
            - button "أرسل الطلب" [ref=e160]
          - generic [ref=e161]:
            - heading "تابع طلب إرجاع سابق" [level=3] [ref=e162]
            - paragraph [ref=e163]: برقم الطلب والهاتف نفسه. يعرض الحالة المسجّلة، وليس أكثر.
            - generic [ref=e164]:
              - generic [ref=e165]:
                - generic [ref=e166]: رقم الطلب
                - textbox "رقم الطلب" [required] [ref=e167]:
                  - /placeholder: VH-20261209-A1B2
              - generic [ref=e168]:
                - generic [ref=e169]: الهاتف الذي طلبت به
                - textbox "الهاتف الذي طلبت به" [required] [ref=e170]:
                  - /placeholder: "01012345678"
              - button "اعرض الحالة" [ref=e171]
      - region "لو تحتاج شيئًا عاجلًا" [ref=e172]:
        - heading "لو تحتاج شيئًا عاجلًا" [level=2] [ref=e173]
        - paragraph [ref=e174]: راسلنا على واتساب. الرسالة يقرأها شخص من الفريق، لا نظام.
        - link "افتح واتساب" [ref=e175] [cursor=pointer]:
          - /url: https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%D8%8C%20%D8%B9%D9%86%D8%AF%D9%8A%20%D8%B3%D8%A4%D8%A7%D9%84%20%D8%B9%D9%86%20%D8%A5%D8%B1%D8%AC%D8%A7%D8%B9%20%D8%A3%D9%88%20%D8%A7%D8%B3%D8%AA%D8%A8%D8%AF%D8%A7%D9%84%20%D9%82%D8%B7%D8%B9%D8%A9.
      - region "الأساس القانوني" [ref=e176]:
        - heading "الأساس القانوني" [level=2] [ref=e177]
        - paragraph [ref=e178]: "المدد أعلاه من قانون حماية المستهلك المصري رقم ١٨١ لسنة ٢٠١٨: المادة ١٧ (إرجاع أو استبدال خلال ١٤ يومًا من الاستلام بلا إبداء سبب)، والمادة ٢١ (٣٠ يومًا للسلع المعيبة)، والمادة ٤٠ (حق العدول في التعاقد عن بعد خلال ١٤ يومًا من الاستلام). هذه الصفحة تشرح ما نفعله، وليست استشارة قانونية؛ لو حالتك خاصة راسلنا قبل الإرسال."
        - list [ref=e179]:
          - listitem [ref=e180]:
            - link "جهاز حماية المستهلك المصري" [ref=e181] [cursor=pointer]:
              - /url: https://cpa.gov.eg/
          - listitem [ref=e182]:
            - link "نص القانون (ترجمة إنجليزية)" [ref=e183] [cursor=pointer]:
              - /url: https://consortiolawfirm.com/egyptian-consumer-protection-law-181-2018-english-translation/
        - paragraph [ref=e184]:
          - link "العودة إلى المجموعات" [ref=e185] [cursor=pointer]:
            - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
  - contentinfo [ref=e186]:
    - generic [ref=e187]:
      - generic [ref=e188]:
        - paragraph [ref=e189]: VH UOMO
        - generic [ref=e190]:
          - paragraph [ref=e191]: بيت الخياطة · القاهرة
          - paragraph [ref=e192]: Downtown Cairoالأحد إلى الخميس، ١١:٠٠ – ٢٠:٠٠
          - link "wa.floatTitle ↗" [ref=e193] [cursor=pointer]:
            - /url: https://wa.me/201000000000?text=wa.floatGeneral
      - generic [ref=e194]:
        - generic [ref=e195]:
          - generic [ref=e196]: خدمة العملاء
          - list [ref=e197]:
            - listitem [ref=e198]:
              - link "تتبع طلبك" [ref=e199] [cursor=pointer]:
                - /url: /%D8%AD%D8%B3%D8%A7%D8%A8%D9%8A
            - listitem [ref=e200]:
              - link "الإرجاع" [ref=e201] [cursor=pointer]:
                - /url: ""
            - listitem [ref=e202]:
              - link "الأتيليه" [ref=e203] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D8%A3%D8%AA%D9%8A%D9%84%D9%8A%D9%87
            - listitem [ref=e204]:
              - link "المجموعات" [ref=e205] [cursor=pointer]:
                - /url: /%D8%A7%D9%84%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A7%D8%AA
        - generic [ref=e206]:
          - generic [ref=e207]: VH بريفيه
          - paragraph [ref=e208]: العضوية بالدعوة. أولوية في كل مجموعة، وقياسات خاصة، وخصم يكبر مع خزانتك.
          - link "اطلب العضوية →" [ref=e209] [cursor=pointer]:
            - /url: /%D8%A8%D8%B1%D9%8A%D9%81%D9%8A%D9%87
        - generic [ref=e210]:
          - generic [ref=e211]: التواصل
          - paragraph [ref=e212]: care@vhuomo.example+20 2 2574 0000
        - generic [ref=e213]:
          - generic [ref=e214]: البيت
          - paragraph [ref=e215]: © 2026 VH Uomo. جميع الحقوق محفوظة.
  - complementary "واتساب المتجر" [ref=e216]:
    - link "تواصل مع المتجر على واتساب" [ref=e217] [cursor=pointer]:
      - /url: https://wa.me/201000000000?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%D8%8C%20%D8%B9%D9%86%D8%AF%D9%8A%20%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20VH%20%D8%A3%D9%88%D9%85%D9%88.
  - alert [ref=e221]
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
      |                                                                                                      ^ Error: returns @390px keeps every control at least 44px tall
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