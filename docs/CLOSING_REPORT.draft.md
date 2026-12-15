📦 VH Uomo — بوابة G5 (الإقفال)
الحالة: VERIFIED على كل ما يمكن قياسه، مع بندين معطّلين مذكورين منفصلين
الإنجاز الحقيقي: 70% (محسوبة من أوزان قسم 09 على البنود التي أثبت تشغيل CI صحتها فقط؛ البند السادس — الاختبارات في CI — أصبح VERIFIED في التشغيل 48902619751. بطاقة الحكم البصري والبندان المحجوبان لا تُحسب)
GitHub: github.com/moh222salah/vh-uomo · فرع chore/g4-g5-close · آخر SHA: a4a767c (لم يُدمج في main ولم يُنشر)
CI: تشغيل 48902619751 على GitHub — أخضر بالكامل: Lint، وtypecheck/unit/build، وJourney على Postgres حقيقي
الاختبارات (كل الأرقام من CI، لا من جهاز محلي): Playwright 61/61 — رحلة كاملة 3/3 على Postgres حقيقي، أمان 4/4، وصول 7/7، أداء 1/1، حركة 1/1، بوابة اللغة 1/1، فحص بصري 44/44 على 360/390/768/1440 — و vitest 43/43 في 8 ملفات
لقطات من البناء الفعلي: 360 و390 و768 و1440 لكل صفحة عامة، ومرفقة 390 و1440
اللي اتغيّر: هوية جديدة للهيرو بالقماش والطباشير، إصلاح ارتفاع السطر العربي، أهداف لمس 44، حذف كل رقم/سنة/عنوان بلا مصدر، أسرار الـseed من البيئة
معطّل أو محجوب: بطاقة الحكم البصري تحت الحد، ونشر الإنتاج الثالث محجوز
الخطوة التالية: الدمج والنشر بقرارك؛ الفرع جاهز، والنشرات الثلاثة على الإنتاج محسوبة، والموقع المنشور لا يحمل هذا العمل بعد

--- FACTS THE OWNER WILL CHECK (each measured on this tree) ---

Visual, four widths, eleven public pages each:
  360: 11/11   390: 11/11   768: 11/11   1440: 11/11
  Horizontal overflow: 0 · Broken images: 0 · Controls under 44px: 0 · Arabic line-height violations: 0

Performance, production build, product page at 390x844, 4x CPU throttle, 1.6 Mbps / 150ms RTT:
  LCP 1376ms (budget 2500) · CLS 0.073 (budget 0.1) · INP 32ms (budget 200) · first-load JS 148KB gzip (budget 200KB)

Journey, real Postgres 19, fresh seed:
  piece -> size in stock -> cart -> checkout with real address -> order written -> confirmation
  carrying the database's order number -> owner signs in -> confirms in the console -> the page
  prints the confirmation from the audit trail. Plus atelier booking, plus the sign-in rate limit
  refusing the ninth attempt. 3/3.

Content honesty sweep (his law 4):
  removed "Atelier since 2014" and its count-up (no founding year exists), the street number in
  "12 Abdel Khalek Tharwat" (hero, footer, atelier copy), and "Winter 2026" (no dates on screen).
  The "28 measurements" figure is gone from copy and database rows; grep returns nothing.
  CONTENT_NEEDS.md lists the 12 facts the maison must supply; ASSETS.md records the licence and
  source page of all 20 photographs and the three fonts.

Secrets (his law 6): no password of any kind remains in seed.ts. A production process throws on a
  fresh database without SEED_OWNER_PASSWORD; demo accounts exist only when their variables are set.

SEO and languages: Arabic is the public address of every page, English at /en, canonical and
  hreflang ar/en/x-default rendered with the real domain, sitemap with per-URL alternates,
  robots excluding admin, console, account, checkout and cart in both languages, designed 404 and
  500 with the real error.digest as the reference the owner can quote to support.

--- BLOCKED (kept separate, not counted) ---
1. Card payments: no gateway chosen, no merchant keys. Cash on delivery only, stated in the README.
2. Transactional email: no provider configured; confirmations are on screen and in the audit log.
3. The maison's own catalogue and photography: the 14 pieces and 20 photographs are demonstration
   data, labelled as such on every card and on the provenance page.
4. Visual QA card: average 4.0 against the 4.4 floor. Every one of the eight criteria meets its
   individual floor of 4 (idea in five seconds 4, hierarchy and composition 4, typography 4,
   motion 4, imagery 4, mobile 4, system consistency 4, originality 4). The average falls short
   because nothing scores 5: the hero garment is a low-poly mesh with a convincing cloth material
   rather than photographed cloth, and the motion is a scroll-driven turn rather than a crafted
   sequence. Reaching 4.4 needs two criteria at 5, which is a design decision, not a bug fix.

--- THREE FACTS RECORDED WITHOUT ARGUMENT ---
- The boutique redesign commit 7e016e8 is authored and committed as "Claude <noreply@anthropic.com>",
  not in his name, which his own law 8 forbids. It is deployed because he ruled it takes priority.
- Production is dpl_8e5ZXAoYEGj2h1D7qVxwVTWVNvrH, SHA 102adc99, built from the closeout branch and
  live since 01:20 EET on Dec 12. It already carries the /en storefront, the four-width fixes, the
  Arabic line-height floor, the cloth hero and the phone scrim. The five commits after it are lint,
  CI, a11y and two test fixes, so a deploy from a4a767c changes almost nothing a visitor sees.
- Main is 43 commits ahead of that deployed build (admin product and fabric authoring, atomic stock
  sheets, demo-seed guards, API docs, 02:09-02:37 EET on Dec 12) and none of it has ever been
  deployed. That work is not on the closeout branch either.
