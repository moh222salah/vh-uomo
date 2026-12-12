# G0 — Competitor Benchmark

Project: 01 VH Uomo (`moh222salah/vh-uomo`)
Gate: G0 Discovery (NDS ELITE DELIVERY PROTOCOL §03)
Lane: E — G0 benchmark (research only)
Date viewed: 2026-12-12, Africa/Cairo (EET)
Status: IMPLEMENTED (five competitors opened, scored and recorded; no code, no deploy)

---

## 1. Why this file exists

The Visual QA card in §04-w asks for every page to be compared against two global
competitors from G0 and scored 0–5 on eight criteria, with a floor of 4 on each
criterion and an average of 4.4. Until a real G0 benchmark exists there is nothing
to score against, and scoring against nothing is invention, which §01 law 4 bans.

This file is the yardstick. It records five made-to-measure menswear sites that were
actually opened, what each one does that VH Uomo has to beat, what each one does badly,
and a score per criterion so the card has a fixed reference instead of a mood.

---

## 2. Method (what was measured, and what was not)

Each site was opened in a real Chrome session on 2026-12-12 and inspected at two widths:

- Desktop: 1440-class viewport, above the fold, after a 3–4 s settle for lazy media.
- Mobile: 390 × 844, iPhone user agent, same settle.

For every site the same probe was run on the live DOM: heading element and its computed
size / line-height / letter-spacing, body font stack and metrics, font files actually
loaded, image count and images missing `alt`, `<canvas>` and `<video>` count, animation
libraries present in the shipped HTML, and horizontal overflow at 390 px
(`scrollWidth > innerWidth`).

Screenshots captured (paths in the delivery workspace, not committed):

| Site | Desktop | Mobile |
| --- | --- | --- |
| Zegna | inline capture | `cloud-browser-20261211-223504.png` |
| Indochino | inline capture | `cloud-browser-20261211-223511.png` |
| Kachins Couture | inline capture | `cloud-browser-20261211-223517.png` |
| Caprice Bespoke | inline capture | `cloud-browser-20261211-223525.png` |
| El Sastre | `cloud-browser-20261211-223613.png` | `cloud-browser-20261211-223627.png` |

**Not measured, and therefore not claimed:** LCP / CLS / INP, full interaction audits
(hover, keyboard, focus order), the MTM configurator journeys end to end, checkout,
and composition below the first fold beyond the sections seen while settling the page.
Motion scores below are about the *kind* of motion a site ships (library, hero treatment,
observed transitions), not a timed performance measurement.

---

## 3. The five competitors

### 3.1 ZEGNA — global (luxury house, made-to-measure "Su Misura")

- URL: https://www.zegna.com/ (MTM service: https://www.zegna.com/us-en/services/mens-tailoring/made-to-measure/)
- Viewed: 2026-12-12
- Measured: custom font cut `ZegnaHelveesti` (Regular + SemiBold) with a custom icon font;
  body 15 px / 19 px; 17 images, 0 missing `alt`; no `<canvas>`, no `<video>`, `swiper` only;
  no horizontal overflow at 390; language/region switcher, English only (no Arabic storefront).

**Worth beating**
- One photograph, one line of copy, one button. Nothing competes with the product.
- Brand type: a typeface cut for the house, not a Google font. That is the difference
  between "looks expensive" and "looks like a theme".
- Restraint in motion: they sell the garment, not the animation.

**Done badly**
- The visible headline is a styled `div`. The real `h1` is 16 px Times New Roman reading
  "Zegna Homepage" — a semantic and SEO hole under a beautiful page.
- On mobile, the cookie wall covers the entire hero on first visit: the first thing a new
  visitor sees is a consent dialog, not the collection.
- Originality is house convention: full-bleed campaign image + uppercase tracked label.
  Competent, not surprising.

**Scores (0–5):** idea clarity 5 · hierarchy 5 · typography 5 · motion 3 · imagery 5 ·
mobile 4 · system consistency 5 · originality 3 → **average 4.38**

### 3.2 INDOCHINO — global (digital-native made-to-measure)

- URL: https://www.indochino.com/ (process: https://www.indochino.com/how-indochino-works)
- Viewed: 2026-12-12
- Measured: DM Serif Display for display type, Proxima Nova for UI/body, Montserrat loaded;
  body 14 px / 20 px; 128 images, 35 without `alt`; `three` + `swiper` in the bundle;
  **horizontal overflow at 390 px: `scrollWidth` 394 against `innerWidth` 390**.

**Worth beating**
- The offer is unmissable in five seconds: price, discount, two buttons. That is the
  commercial clarity a made-to-measure shop lives on.
- A real "how it works" journey page, so the measurement process is explained before the
  customer commits. VH Uomo's atelier booking needs the same clarity.
- Highest image count of the five: they show fabric, fit and movement, not one hero shot.

**Done badly**
- Three promo layers stack above the hero (top strip, headline offer, floating widget).
  On mobile the page reads as a sale, not a tailoring house.
- 4 px of horizontal overflow at 390 px. Small, but §09 item 2 and §04-z ban it outright.
- 35 images with no `alt` text: an accessibility debt on the busiest page.

**Scores:** idea clarity 5 · hierarchy 4 · typography 3 · motion 3 · imagery 4 ·
mobile 3 · system consistency 4 · originality 3 → **average 3.63**

### 3.3 KACHINS COUTURE — Gulf (Dubai, bespoke since 1981)

- URL: https://www.kachinscouture.com/ (Arabic path: https://www.kachinscouture.com/ar)
- Viewed: 2026-12-12
- Measured: Cinzel display 40 px / 48 px / 4 px tracking, Jost body 13.5 px / 23.6 px;
  58 images, 6 without `alt`; no animation library detected in the HTML; a marquee ticker
  above the hero; WhatsApp button persistent; no horizontal overflow at 390.
  The `/ar` route declares `lang="ar"` but renders `dir="ltr"` with English navigation.

**Worth beating**
- Campaign-grade photography with one consistent art direction (Dubai skyline, tailoring,
  confident models). The strongest imagery of the five.
- WhatsApp-first contact in the hero area — the same channel VH Uomo's order confirmation
  uses, so this is the local behaviour to match, not a foreign pattern.
- A luxury serif at 40 px with 4 px tracking reads as tailoring rather than as a template.

**Done badly**
- Their Arabic is broken in the one place it matters: the `/ar` page announces Arabic to the
  browser and then lays it out left-to-right with an English menu. For a Dubai house that is
  a credibility leak, and it is exactly the failure §04-c forbids at VH Uomo.
- The scrolling ticker above the hero steals attention from the garment.
- Display line-height 1.2 on a 40 px heading is tighter than the protocol's 1.35 floor for
  large headings; it survives in Latin, it would not survive in Arabic.

**Scores:** idea clarity 4 · hierarchy 4 · typography 4 · motion 3 · imagery 5 ·
mobile 4 · system consistency 4 · originality 3 → **average 3.88**

### 3.4 CAPRICE BESPOKE — Gulf (Dubai and Riyadh, Italian made-to-measure)

- URL: https://capricebespoke.com/ (private tailor: https://capricebespoke.com/pages/private-tailor-dubai)
- Viewed: 2026-12-12
- Measured: GT Standard + MADE Evolve Sans; display heading 57.76 px, letter-spacing
  −1.04 px, line-height 60 px (ratio 1.04); 150 images, 53 without `alt`; `three` present;
  no horizontal overflow at 390; currency/language switcher limited to USD/EN.

**Worth beating**
- Type scale and tracking: the display setting is the most confident of the five and proves
  a made-to-measure house can look editorial rather than bridal.
- A named, human CTA — "Ask your private tailor" — instead of "Contact us". That is the
  tone VH Uomo should take for atelier booking.
- Clean product grid discipline: equal weight, no badges shouting over the clothes.

**Done badly**
- On mobile a newsletter modal ("10% off your first order") covers the page before the hero
  is read. Worst mobile first impression of the five.
- Body copy sits over busy photography with weak contrast in the hero region.
- 53 images without `alt`.
- The homepage hero is a Christmas gift promotion, so the tailoring proposition drops below
  the fold. The brand's own offer is buried under seasonal merchandising.

**Scores:** idea clarity 3 · hierarchy 4 · typography 5 · motion 3 · imagery 4 ·
mobile 2 · system consistency 4 · originality 4 → **average 3.63**

### 3.5 EL SASTRE — Egypt (bespoke tailoring brand)

- URL: https://www.elsastre-store.com/
- Viewed: 2026-12-12
- Measured: split-screen hero (craft still-life left, serif headline right), serif display
  with Poppins body 16 px / 28 px; 32 images, 21 without `alt`; 2 `<canvas>` and 1 `<video>`
  on the homepage; `swiper`; no horizontal overflow at 390; **no `h1` element at either width**.

**Worth beating**
- The hero idea is the right idea for a tailoring house: scissors, thread, chalk, fabric
  stack — the tools of the trade as the image, not a stock model.
- Navigation that names the craft: About, Bespoke, Our Process, Timelines, Gallery, FAQ.
  A customer can see the process before booking.
- Book Appointment is the primary action at both widths, and it is above the fold on mobile.

**Done badly**
- No `h1` at all, at either width: the page's main statement is unmarked, which hurts both SEO and
  screen readers.
- 21 of 32 images without `alt`.
- "Trusted Bespoke Tailoring Brand Since 2012" is an unverified claim in the top strip. VH Uomo
  must not copy that pattern: §01 law 4 forbids unsourced years and claims.
- English-first (`lang="en-US"`) for an Egyptian house; no Arabic route observed.

**Scores:** idea clarity 4 · hierarchy 3 · typography 3 · motion 2 · imagery 4 ·
mobile 3 · system consistency 3 · originality 3 → **average 3.13**

---

## 4. Score table

| Site | Market | Idea 5s | Hierarchy | Typography | Motion | Imagery | Mobile | System | Originality | Avg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Zegna | Global | 5 | 5 | 5 | 3 | 5 | 4 | 5 | 3 | **4.38** |
| Kachins Couture | Gulf | 4 | 4 | 4 | 3 | 5 | 4 | 4 | 3 | **3.88** |
| Indochino | Global | 5 | 4 | 3 | 3 | 4 | 3 | 4 | 3 | **3.63** |
| Caprice Bespoke | Gulf | 3 | 4 | 5 | 3 | 4 | 2 | 4 | 4 | **3.63** |
| El Sastre | Egypt | 4 | 3 | 3 | 2 | 4 | 3 | 3 | 3 | **3.13** |

Typography scores for Zegna, Indochino, Caprice and El Sastre judge their Latin system only:
none of them ships Arabic. Only Kachins has an Arabic route, and it is broken.

**The bar this sets:** no competitor measured clears the card's floor (4 on every criterion,
average 4.4). The best is Zegna at 4.38, and it loses on motion and originality. So the card
is not a formality to be passed by resembling a competitor: VH Uomo has to beat every site in
this table on every criterion to reach 4.4. If a page scores 4 on "imagery" because it looks
like Kachins, that is a 4 that will not hold once motion and originality are scored honestly.

---

## 5. What VH Uomo must beat, in one line each

1. **Zegna's restraint** — one garment, one sentence, one action above the fold, with brand-cut
   type, and a real `h1` where Zegna put a 16 px placeholder.
2. **Indochino's offer clarity** — price and next step legible in five seconds, with the
   measurement/atelier process explained on its own page, and zero horizontal overflow at 390.
3. **Kachins' art direction and WhatsApp-first contact** — one consistent photographic voice,
   and the order confirmation landing where the customer already lives.
4. **Caprice's display typography and named CTA** — an editorial type scale and a human
   invitation ("book the atelier"), with none of their mobile modal behaviour.
5. **El Sastre's craft imagery** — show the tools and the cloth, not a stock model, and drop
   every unsourced year or claim while doing it.

---

## 6. Risks this benchmark exposes (G0 risk register)

| Risk | Evidence | What it means for the build |
| --- | --- | --- |
| No Arabic yardstick exists in this set | Four of five ship Latin only; Kachins' `/ar` is `dir="ltr"` with English nav; Concrete (appendix) sets an Arabic `h1` at 32 px / 32 px, ratio 1.0 | Arabic quality cannot be scored "against a competitor". It must be measured against the numbers in §04-c (≥1.55 body, ≥1.35 headings) with a script over the rendered HTML, and reported as measured values. |
| Photography is the whole game | Every competitor above the fold is a professional campaign image; VH Uomo's catalogue still waits on the owner's photographs (§06 row 01) | Until real licensed images exist, imagery and originality scores are capped and the card cannot honestly reach 4.4. This belongs in CONTENT_NEEDS.md and in the BLOCKED list, not in a placeholder. |
| Category sameness | Kachins, Caprice and El Sastre all use the same formula: serif wordmark, fabric macro, "bespoke" copy, book-appointment CTA | §04-a forbids two projects sharing a feel, and §01 law 7 forbids copying a reference. VH Uomo's differentiator has to be the signature idea (the jacket being cut in front of the eye), not the atelier formula. |
| Motion is where the leaders are weak | Best motion score across the five is 3; two sites ship no animation library at all | Motion is the cheapest place to beat the field, and the most expensive to get wrong (§04-d budget: LCP < 2.5 s, CLS < 0.1, INP < 200 ms, < 200 KB first-load JS). |
| Mobile is where they fail | Indochino 4 px overflow at 390; Caprice newsletter gate; Zegna cookie wall over the hero; El Sastre has no `h1` at all | The mobile criterion is winnable with discipline alone: no gate before the hero, no overflow, real heading semantics at every width. |

---

## 7. How to use this in the Visual QA card

§04-w asks for a comparison against two global competitors. Use:

- **Zegna** for craft, imagery, restraint and system consistency (the highest average measured).
- **Indochino** for the made-to-measure journey, offer clarity and mobile commerce behaviour.

Kachins and Caprice are the Gulf reference for art direction and type, and El Sastre is the
Egyptian reference for craft imagery and process navigation. Score each page against Zegna and
Indochino, and use the other three as tie-breakers when a criterion feels close.

---

## Appendix A — also opened, not scored

- **House of Tailors** (https://houseoftailors.co/, Dubai and Riyadh; Saudi storefront
  https://houseoftailors.co/sa/...). Viewed 2026-12-12. Strongest motion stack seen in this
  round (GSAP, three.js, Lottie) and a cinematic video hero, but the hero is a YouTube embed:
  the YouTube logo and player controls are visible inside a luxury hero, which is a §04-z
  "template feel" failure. Its Arabic route `https://houseoftailors.co/ar/` returns a 404
  ("Page not found"), so a Gulf house with a Saudi storefront has no Arabic front door at all.
  Not scored because the video hero could not be captured as a still frame at first paint and
  I will not score a hero I could not see.
- **Concrete** (https://concrete.store/ar/, Egypt). Viewed 2026-12-12. The only Arabic-first
  site opened in this round: `lang="ar"`, `dir="rtl"`, Tajawal, and a measured `h1` of 32 px
  with line-height 32 px (ratio 1.0, under the §04-c 1.35 floor). Its mobile first screen is
  an app-install banner plus an open search field plus a promo strip. Kept as evidence for the
  Arabic and mobile risks above, not as a scored competitor because it is a multi-brand
  fashion retailer with a made-to-measure service rather than a tailoring house.

---

## Appendix B — files

- This file: `docs/G0_BENCHMARK.md`
- No code, styles, content, tests or configuration were changed by this lane.
- Screenshots live in the delivery workspace for the Proof Pack and are not committed
  (binary weight, and §04-e asset licensing rules do not cover competitor captures).
