# Content needs

VH Uomo · NDS Digital · repository `vh-uomo`

Every row below is a fact the house has to supply. None of it is invented, estimated, or
filled with a placeholder that reads like a fact. Where a page needs the item to be
meaningful it shows an honest empty state or says plainly that the detail is not published
yet; where the shop cannot work without a number, the number in the build is marked as
demonstration data in the interface itself and listed here.

Status vocabulary: **VERIFIED**, **IMPLEMENTED**, **BLOCKED**, **NOT STARTED**.

## Blocking the real shop

| ID | Item needed | Where it appears | Why it cannot be invented | Status |
| --- | --- | --- | --- | --- |
| C-01 | Product photography for every SKU (front, back, detail, fabric macro) | Product pages, collection cards, social previews | A stock or generated image cannot stand in for the garment being sold | BLOCKED |
| C-02 | Measured size charts per size (chest, waist, shoulder, sleeve, length) | Product page size guide | A wrong size table makes a client buy the wrong fit | BLOCKED |
| C-03 | Fabric composition and care instructions per SKU | Product page, product structured data | Consumer-facing product claim | BLOCKED |
| C-04 | Price list and currency per item | Product page, cart, checkout, product structured data | Commercial fact | BLOCKED |
| C-05 | Delivery cost per governorate, cash-on-delivery fee, free-delivery threshold | Cart, checkout, order summary | Commercial fact with no source in the code | BLOCKED |
| C-06 | Atelier address, telephone, email, WhatsApp number and opening hours | Footer, contact block, atelier page, booking confirmation | Contact fact | BLOCKED |
| C-07 | Return, exchange and refund policy approved by the house | Returns page, checkout consent | Legal text the house is bound by | BLOCKED |
| C-08 | Brand story, and whether a founding year is stated at all | Home, about copy, footer | Cannot be invented | BLOCKED |
| C-09 | Legal entity name, commercial register and tax registration number | Footer, invoices, structured data | Legal fact | BLOCKED |
| C-10 | Model credits and shoot rights for every photograph the house uses | Image captions, ASSETS.md | Rights | BLOCKED |
| C-11 | VH Prive tiers: the discount per tier and the lifetime spend that unlocks each | Home, VH Prive page, account page, cart totals | Commercial terms | BLOCKED |
| C-12 | VAT: whether the house is registered, the rate that applies and whether published prices include it | Cart, checkout, invoices | Tax fact | BLOCKED |
| C-13 | Fitting count included in a commission | Atelier page, home, product page for made-to-measure | Service definition | BLOCKED |
| C-14 | Atelier opening days and the booking slots the house actually keeps | Booking calendar, atelier page | Service fact | BLOCKED |
| C-15 | The reply time the house promises a client on WhatsApp | Returns page, return status messages, order confirmation | Service commitment the house must keep | BLOCKED |
| C-16 | Cloth houses, compositions and weights for every fabric shown | Product page fabric block, product structured data | Supplier and material claim | BLOCKED |
| C-17 | Collection and season naming | Home hero, ticker, collection pages | Brand and product fact | BLOCKED |
| C-18 | Which sizes and colours each piece is cut in, and the stock held | Product page, cart, console | Inventory fact | BLOCKED |
| C-19 | The public domain, and confirmation that `vh-uomo.vercel.app` stays the canonical host | Every canonical URL, hreflang pair, sitemap, robots | A domain change rewrites every canonical and alternate | BLOCKED |
| C-20 | Brand files: wordmark, monogram, favicon set | Header, footer, `icon.svg`, `apple-icon.png`, social previews | Brand asset | IMPLEMENTED: logo supplied by the owner and traced to SVG on 2026-12-13; owner to confirm the final vector master |
| C-21 | Licence text for the three typefaces shipped in the build (Fraunces, Inter, Noto Sans Arabic) | Repository licence folder | Font licence must ship with the font | BLOCKED |

## Demonstration data that is in the build today

The catalogue is a working demonstration and says so in the interface: every piece carries
a "Demo piece" chip on its card and on its page, and `/المصدر` (`/en/provenance`) lists each
piece, its status and the source and licence of every photograph. The values below are the
ones a client can currently see, and each becomes real only when the row above it is
answered.

| Value in the build | Where | Owner row |
| --- | --- | --- |
| 14 seeded pieces with names, summaries, stories, prices (EGP 2,100 – 52,000) and stock | Catalogue, product pages, cart, console | C-01, C-03, C-04, C-18 |
| Delivery bands 120 / 150 / 180 / 220 EGP by governorate, 25 EGP cash-on-delivery fee, free delivery over 8,000 EGP | Cart, checkout (`src/lib/pricing.ts`) | C-05 |
| VAT 14% included in the displayed price | Cart, checkout (`src/lib/money.ts`) | C-12 |
| Prive tiers 3% / 7% / 12%, unlocked at 50,000 / 150,000 / 400,000 EGP lifetime | Home, VH Prive page, account (`src/lib/membership.ts`) | C-11 |
| Two fittings per commission | Atelier page, home, made-to-measure summary | C-13 |
| Atelier closed on Fridays, slots from 11:00 to 19:30 | Booking calendar (`src/lib/appointments.ts`) | C-14 |
| Eight cloth houses (Vitale Barberis Canonico, Fox Brothers, Holland & Sherry, Dormeuil, Loro Piana, Solbiati, Caccioppoli, Drago) with composition and weight per fabric | Product page fabric block | C-16 |
| "Replies within one working day" | Returns page, return statuses, order confirmation | C-15 |
| The Pexels stock photographs used for every image on the site | All pages (`src/lib/provenance.ts` records each source and licence) | C-01, C-10 |

## Removed in this pass, because nothing supported them

| Was on the site | Why it was removed |
| --- | --- |
| Street address "12 Abdel Khalek Tharwat, Downtown Cairo" | No source. The house has not published an address; the footer now says the atelier is in Cairo, by appointment |
| Telephone "+20 2 2574 0000" and email `care@vhuomo.example` | No source, and the domain is a placeholder. Both are replaced by the honest "not published yet" line |
| "Atelier since 2014" and the counting-up 2014 on the home page | No founding year exists in any source |
| Opening hours "Sunday to Thursday, 11:00 – 20:00" | The house has not stated its hours; the site now says by appointment |
| "Each slot takes two clients" | Capacity was invented |
| "Winter 2026" in the hero and the ticker | Season naming is the house's, not ours |
| "Named for the first client who ordered it three times in one season" | An invented client and an invented anecdote |
| "Ours is 12mm on a mid-grey ground" | A made-up measurement of a real-world garment |
| Three fittings in one place and two in another | The site contradicted itself; it now says two everywhere and the count is C-13 |
| Every English-only block on the VH Prive page | Arabic is the public language; those lines are now translated in `src/lib/strings.ts` |

## How this file is used

- Nothing here blocks the build. A page that needs an item ships with an honest empty state
  or an explicit "not published yet" line, never with a plausible-looking invention.
- When an item arrives, its row moves to VERIFIED, the interface loses the demo marker for
  that data, and `src/lib/provenance.ts` is updated in the same change.
- A new fact that appears in copy, structured data or a social preview without a row here is
  a defect. The gate for this project (section 09, item 10) is that no number, year, address,
  coordinate, certification or testimonial exists without a source.
