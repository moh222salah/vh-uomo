# Content needed from the owner

Everything the build could not state truthfully, because no source existed for it. Nothing in this
list appears as a fact on the storefront; where a sentence depended on one, the sentence was
rewritten to say less rather than invent a number.

| # | What is missing | Where it would go | What the build does today |
| --- | --- | --- | --- |
| 1 | The maison's real founding year | Hero facts, About copy | The founding year is not shown at all. "Atelier since 2014" and its count-up animation were removed (DECISIONS D-04) |
| 2 | The atelier's real street address | Hero facts, footer, atelier page, order confirmation | City only: "Downtown Cairo" / "وسط القاهرة" |
| 3 | Real opening hours per day | Atelier page, footer | "Sunday to Thursday, 11:00 to 20:00" is carried from the earlier build and needs confirming or replacing |
| 4 | Real contact details | Footer, WhatsApp button | `care@vhuomo.example`, `+20 2 2574 0000` and the WhatsApp number are placeholders from the build |
| 5 | The real catalogue: names, stories, prices, sizes, stock | Collections, product pages | 14 demonstration pieces, each marked "Demo piece" and listed on `/المصدر` |
| 6 | The maison's own photography | Every image on the storefront | 20 licensed Pexels photographs, each with its source page recorded in `ASSETS.md` |
| 7 | Membership terms: tier names, discount percentages, spend thresholds | VH Prive page, pricing | 3% / 7% / 12% and the three thresholds are invented demo terms, disclosed as demo data (DECISIONS D-06) |
| 8 | The cloth mills actually used | Product pages (fabric block) | The named mills (Vitale Barberis Canonico, Fox Brothers, Holland & Sherry, Dormeuil, Loro Piana, Solbiati, Caccioppoli, Drago) describe what the demo assumes; `/المصدر` says so in both languages |
| 9 | Whether the maison accepts bank transfer and atelier payment | Checkout | The three payment methods are offered as they were built; only cash on delivery is confirmed on WhatsApp |
| 10 | Delivery bands and fees per governorate | Checkout, order totals | The bands and the COD fee are the build's own numbers, not the maison's rate card |
| 11 | A payment gateway choice (Paymob / Fawry / Stripe) and merchant keys | Checkout | No online payment. Cash on delivery only, stated in README and on the provenance page |
| 12 | A transactional email provider | Order and booking confirmations | Confirmations are shown on screen and recorded in the audit log; nothing is emailed |

## Numbers that were removed rather than sourced

- `2014` — the founding year, in the hero facts and in the `CountUp` animation that drew it.
- `12` — the street number of the atelier address.
- `28` — an earlier "28 measurements" figure that never had a source. It is gone from the copy and
  from the database rows; `grep -ri "28 measurement"` over `src/` returns nothing.
