# Decisions

VH Uomo · NDS Digital · repository `vh-uomo`

This file records every decision taken while building this project, so no decision has to be remembered or re-argued. A pending decision never stops work: the default is recorded here, the work continues, and the owner changes any entry with one word.

Status vocabulary: **VERIFIED**, **IMPLEMENTED**, **BLOCKED**, **NOT STARTED**.

## Standing decisions (every NDS repository)

| ID | Decision | Source |
| --- | --- | --- |
| D-001 | Status vocabulary for every item in this portfolio is one of VERIFIED, IMPLEMENTED, BLOCKED, NOT STARTED. Nothing is called finished without evidence. | Protocol 01.12, 02 |
| D-002 | Delivery means full code on GitHub plus a Proof Pack. A deployment or a live link is extra, never the completion criterion. | Protocol 01.1 |
| D-003 | One project is worked at a time in the fixed order 01 to 12. Inside a single project, lanes may run in parallel as long as each lane owns separate files. | Protocol 01.2, 03 |
| D-004 | No dates and no durations appear in any screen, README or roadmap. Projects advance by phases and gates only. | Protocol 01.3 |
| D-005 | Zero invention: no numbers, founding years, addresses, coordinates, certifications, client opinions, sizes or accreditations without a source. Anything unsourced is recorded in CONTENT_NEEDS.md and reported to the owner. | Protocol 01.4 |
| D-006 | Nothing simulated is shown as real. Any demo or synthetic data is labelled DEMO in the interface itself. | Protocol 01.5 |
| D-007 | Secrets live only in the owner's vault. No token or password in chat, README, code, seed or CI log. A seed never touches an existing account. Any exposed secret is reported to the owner immediately with a rotation request. | Protocol 01.6 |
| D-008 | Competitor sites are studied, never copied. No headline, copy block or layout is reused from a reference site. | Protocol 01.7 |
| D-009 | Git: commits are authored as the owner (see R-003), Conventional Commits, a branch per lane, a pull request per merge, no force push, and no lane edits a file owned by another lane. | Protocol 01.8 |
| D-010 | Deployment is gated. Automatic git deployments are disabled on every Vercel project of this account. Deploy only when a gate closes, at most 3 deployments per project unless the owner says otherwise, and verify locally with a build and screenshots first. | Protocol 01.9 |
| D-011 | A pending decision does not stop work. Take the best default, record it here, continue, and report it. The owner changes any entry with one word. | Protocol 01.11 |
| D-012 | Architecture reference is Laravel 13 with Next.js and PostgreSQL. One suitable stack per project, and no dead stack left in the repository: use it, delete it, or document it as an alternative. | Protocol 05 |
| D-013 | Repository shape follows nds-tech: apps/, docs/, infra/, ops/, CI in .github/workflows with lint, typecheck, tests, build and Playwright E2E, plus Dockerfile, docker-compose and .env.example. | Protocol 05 |
| D-014 | The GitHub About field holds the deploy link only: no description, no topics. | Owner instruction recorded for this portfolio |
| D-015 | The README carries an honest Works / Not built table and claims nothing that the repository does not contain. | Protocol 05, 02 |
| D-016 | Performance budget is measured on a production build under throttled CPU and network: LCP below 2.5s, CLS below 0.1, INP below 200ms, initial JavaScript below 200KB gzip excluding the lazy 3D bundle. Only measured numbers are quoted. | Protocol 04d |
| D-017 | Visual QA: screenshots of every page at 360, 390, 768 and 1440 taken from the real build, eight criteria scored 0 to 5, minimum 4 per criterion and 4.4 average, otherwise the gate is reworked. | Protocol 04f |
| D-018 | Arabic typography is first class, not a translation: line height at least 1.55 for body text and 1.35 for large headings, logical CSS properties (inline-start/end), RTL-mirrored icons, tested with long Arabic strings and Arabic-Indic numerals. | Protocol 04c |
| D-019 | Generated imagery is marked illustrative and is never presented as a real product, person or project. | Protocol 04e |
| D-020 | Banned in every build: empty grey image boxes, lorem ipsum, invented testimonials or statistics, template-looking layout, Arabic line collisions, tap targets under 44px, horizontal scroll at 390, console errors, and buttons or links that do nothing. | Protocol 04g |

## Decisions for this repository

| ID | Decision | Source |
| --- | --- | --- |
| R-001 | This repository is the canonical source for project 01, VH Uomo (Menswear retail with a tailoring atelier, Egypt market). | Protocol 06 row 01 |
| R-002 | Signature experience to be built and confirmed at gate G1: The jacket is tailored in front of the eye while scrolling (3D), with an original headline that copies no reference site. | Protocol 04a, 06 |
| R-003 | Commit identity is the owner's GitHub identity: name `𝕄𝕆ℍ𝔸𝕄𝔼𝔻 𝕊𝔸𝕃𝔸ℍ`, email `49716416+moh222salah@users.noreply.github.com`. Existing history is not rewritten. | Protocol 01.8, verified on this repository's commits |
| R-004 | `DECISIONS.md`, `CONTENT_NEEDS.md` and `ASSETS.md` live at the repository root. Discovery material stays in `docs/`. | Protocol 11.1 |
| R-005 | Mandatory end-to-end journey for acceptance: Product to size and colour, to cart, to order and confirmation over WhatsApp, to admin confirmation, plus the atelier booking. | Protocol 06 row 01 |
| R-006 | Honesty barrier for this project: No size numbers, founding year or coordinates without a source, and the catalogue waits for the owner's own photography. | Protocol 06 row 01 |
| R-010 | Catalogue images are the owner's own photography. Until they exist, product imagery is marked as illustrative and is never shown as the real garment. | Protocol 01.4, 04e |
| R-011 | Size charts are published only with a measured source (owner or manufacturer). No size table is derived or estimated. | Protocol 01.4 |
| R-012 | WhatsApp order confirmation is the accepted checkout outcome; no card payment is assumed. | Protocol 06 row 01 |

## Decisions taken in the content, search and Arabic pass

| ID | Decision | Source |
| --- | --- | --- |
| R-020 | Two public address spaces, one router: Arabic keeps the maison's addresses (`/المجموعات`) and English lives under `/en` (`/en/collections`). The middleware rewrites both onto the internal route, so a language has its own URL instead of a cookie. | Protocol 04c, 05 |
| R-021 | The language follows the URL, not the cookie. The cookie only records the visitor's choice, and when the two disagree the visitor is moved to the matching address with a 307. This is what makes a canonical and an hreflang pair truthful: one address, one language, and a crawler that sends no cookies still gets the right one. | Protocol 05 |
| R-022 | `/` is the Arabic home page and `/en` is the English one, and `x-default` points at the Arabic address. Arabic is the market language and every other public address is already Arabic, so a first-time visitor gets Arabic rather than a page that changes language on the next click. The owner reverses this with one word and it is one line in the middleware. | Protocol 04c |
| R-023 | Canonicals, hreflang alternates, the sitemap and the social preview URLs are all built from one route table (`src/lib/routes.ts`) that the middleware rewrites with, so a canonical can never name an address the site does not serve. | Protocol 05 |
| R-024 | The sitemap carries one entry per page with `ar` and `en` alternates, rather than two entries for the same page. The console, the account, the cart and the checkout are absent from it and disallowed in robots.txt in both address spaces. | Protocol 05 |
| R-025 | Social previews are 1200×630 JPEG crops of the same licensed photograph the page shows, generated into `public/og/`. No generated artwork and no text overlay, so a preview cannot show a garment or a claim the page does not. | Protocol 04e, 04g |
| R-026 | Structured data is limited to what the site can back up: `Organization` and `WebSite` site-wide, `Product` on a piece (with a `catalogueStatus` property that marks demonstration data), and `BreadcrumbList` on the catalogue paths. No address, telephone, opening hours, rating or review, because the house has not supplied them. | Protocol 01.4, 05 |
| R-027 | An invented street address, telephone number, email address, founding year, opening hours, booking capacity, season name, client anecdote and cloth measurement are removed from the copy. `CONTENT_NEEDS.md` lists what replaced them and why. | Protocol 01.4 |
| R-028 | The house contradicted itself on fittings: three in two places, two in a third. The site now says two everywhere (baste and finished shoulder), and the real count is C-13. | Protocol 01.4 |
| R-029 | Money in the build stays as demonstration data because a working shop needs it, and it is now labelled as such on the cart and the checkout as well as on the piece, with every value listed in `CONTENT_NEEDS.md`. | Protocol 01.5 |
| R-030 | The footer no longer carries contact details. It says the atelier is in Cairo, by appointment, and that the address, telephone and email are published once the house approves them; the WhatsApp link still appears when a number is configured. | Protocol 01.4 |
| R-031 | The 404 and the 500 are designed pages in both languages, and a `global-error` covers a failure of the layout itself, which cannot use the stylesheet. The 500 reads the language the shell rendered and shows both languages if it cannot. | Protocol 04c, 04g |
| R-032 | Arabic is the default for an address the route table does not name (the console, a dead link), so a first-time visitor never sees one language on the page and the other after one click. | Protocol 04c |
| R-033 | `ASSETS.md` is now the register the protocol asks for: every photograph, its source page and its licence, the derived social previews, the three typefaces and the brand files, with the missing font licence text recorded as C-21 instead of being assumed. | Protocol 04e, 11.1 |

## Open decisions awaiting the owner

| Topic | Default taken now |
| --- | --- |
| Deploy link for the GitHub About field | Set at the first gate that produces a live build; the field stays empty until then rather than holding a placeholder. |
| Custom domain | Every project currently runs on a vercel.app host. A custom domain is the owner's call. |
| Public domain for canonicals | Canonicals, hreflang pairs, the sitemap and robots all use `SITE_URL`, which is `https://vh-uomo.vercel.app` today. A different domain rewrites every canonical, so it is C-19 and must be set in the environment before launch. |
| Payment provider | Cash on delivery is the only payment path assumed. Any online payment needs the owner's decision and credentials. |
| Production email provider | Transactional email is not configured. Needed before any real customer message can be sent. |

## How this file changes

Every decision taken during a gate is appended here in the same pull request that implements it. A decision the owner reverses is marked reversed with the replacement recorded next to it, never deleted.

---

## Integrator decisions, G4 close (lane integration)

## G4 close (2026-12-12)

### D-01 — The hero headline

Three alternatives were written for the hero and one was chosen. All three are recorded so the
choice is reversible without rewriting the reasoning.

| # | English | Arabic | Verdict |
| --- | --- | --- | --- |
| A | A suit is measured in millimetres. Presence is not. | البدلة تُقاس بالملّيمتر. الحضور لا يُقاس. | **Chosen** |
| B | The shoulder falls where it should. The rest follows. | الكتف يقع في مكانه. والباقي يتبع. | Runner-up: the most craft-specific, but it names one part of one garment |
| C | Cut once for you. Worn for years. | يُقص مرة على مقاسك. ويُلبس سنوات. | Rejected: "worn for years" is a durability claim nothing in the build can support |

Why A: it is original, it says what the maison sells (measured tailoring) without a number or a
date, and it earns the second sentence in the brass accent colour that the hero already renders
on the words after the first full stop.

### D-02 — Language of the default page

Arabic is now the default language of every public page, not English. The store's public URLs are
Arabic (`/المجموعات`), its audience is Egyptian, and before this change the root page rendered
`lang="en"` while every link led to an Arabic URL. English is served when asked for: the language
switch, or the `?lang=en` address of the page.

### D-03 — How the two languages are addressed

`?lang=en` is the address of the English rendering of a page; the bare path is Arabic. Each public
page declares `canonical` plus `hreflang` for both. Path-prefixed locales (`/ar/...`, `/en/...`)
would be the cleaner long-term address, but that is a router rewrite across every route and is
**deferred**, not done.

### D-04 — The unsourced founding year and address

`Atelier since 2014` (and the counting animation that drew it) is gone: no source exists for it.
`12 Abdel Khalek Tharwat` is gone from the hero, the footer and the atelier copy for the same
reason. Both are listed in `CONTENT_NEEDS.md` for the owner to supply or leave out.

### D-05 — Arabic line-height floor

Arabic headings and body text get a line-height floor of 1.4 and 1.75 through unlayered rules in
`globals.css`, so they win over the tight Latin display leading (`leading-[0.95]`) the hero uses.
The E2E suite asserts the computed ratio on every h1/h2 at four widths.

### D-06 — The catalogue's commercial numbers stay, labelled

Membership discounts (3% / 7% / 12%), tier thresholds and piece prices are invented demonstration
terms. They stay in the build because the pricing logic exercises them, and they are disclosed as
demo data on `/المصدر` (provenance) and listed in `CONTENT_NEEDS.md`. They are not presented as
the maison's real terms.

### D-07 — Rate limiting is in-process

`src/lib/ratelimit.ts` is an in-memory fixed window: correct for one Node process, per-instance
behind several. It now covers sign-in, registration, checkout, atelier booking, membership
requests and the return lookup. Moving to Redis or a database table is recorded in
`ARCHITECTURE.md` as the upgrade path, not done here.

### D-08 — Playwright replaced the ad-hoc puppeteer script

The journey is now `e2e/journey.spec.ts` (piece → size/colour → cart → checkout → order number →
owner confirmation in the console, plus atelier booking and the sign-in rate limit), with
`e2e/visual.spec.ts` (360/390/768/1440, no sideways scroll, Arabic line-height, 44px targets) and
`e2e/perf.spec.ts` (throttled LCP/CLS/JS budget). The old script stays as `npm run e2e:legacy`.

### D-09 — The 3D showroom no longer stands on a tailor's form

Section 04-z bans 3D figures that read as a doll or a mannequin, and the hero showed a headless
tailor's form on a lit platform. The form is gone from the scene: shirt torso, neck, walnut cap,
collar points, tie, hands, legs and shoes are no longer added to the 3D group. What remains is the
jacket itself, with its sleeves and shirt cuffs, assembling as the visitor scrolls, which is the
signature idea the owner wrote for this project ("الجاكيت يُفصَّل أمام العين مع التمرير"). The
platform, the light cone and the tape measure stay: they are the atelier, not a body.

### D-10 — A black tile in a screenshot is not always a black tile on the page

The winter-edit row photographed as a solid black card for the third piece. It is not a missing
asset: the file exists, its mean brightness is normal, and a run that walks the page before
capturing reports zero failed requests and zero broken images. The tile was a lazy image that had
not loaded when a full-page screenshot was taken. The capture helper now scrolls the whole page
first, so future evidence does not show a defect that is not there. Anything that still photographs
black after that scroll is a real defect and must be treated as one.

## G5 polish (2026-12-12) — DevOps lane

### D-11 — The repository keeps one application tree, not apps/infra/ops

The protocol's reference layout is `apps/`, `docs/`, `infra/`, `ops/`. This project is a single Next.js
application with an unwired Laravel scaffold beside it, so the intent is mapped rather than the folder
names: `src/` and `backend/` are the applications, `docs/` plus the root documents are the docs,
`Dockerfile`/`docker-compose.yml`/`.env.example` are the infra, and `.github/workflows/`, `scripts/` and
`docs/BACKUP.md` are the ops. Renaming the tree would move every import path and touch every lane for no
behavioural gain. `ARCHITECTURE.md` carries the mapping table.

### D-12 — Lint is blocking, and two existing errors are named rather than hidden

ESLint with `next/core-web-vitals` is now a script and a CI step, and it fails the build. The run is
clean except two errors in `src/components/Reveal.tsx` (`react-hooks/set-state-in-effect`, a
`setShown(true)` inside an effect) and three `no-img-element` warnings. Those two errors belong to the
lane that owns components, so they are reported instead of silenced with a rule change or a
`continue-on-error`. Until they are fixed the lint step is red by design.

### D-13 — The local stack refuses to start without an owner password

`docker-compose.yml` uses `${SEED_OWNER_PASSWORD:?…}`, so `docker compose up` stops with a message
instead of creating an owner account whose password nobody chose. The alternative — a default in the
compose file — would put a working credential in the repository, which the protocol forbids.

### D-14 — `SESSION_SECRET` was removed from the environment template

The variable was documented but never read: sessions are opaque random tokens whose SHA-256 is stored in
the database, so nothing is signed. A template that lists a variable the code ignores teaches the next
operator to set a secret that does nothing.

### D-15 — The seed refuses in production and stays quiet elsewhere

`src/lib/seed.ts` now takes every password from the environment. On a fresh database a production
process throws when `SEED_OWNER_PASSWORD` is missing, because the owner account is the only way into the
console and an account nobody chose a password for is worse than a loud failure. Outside production it
warns and leaves the account out instead of throwing: two existing test files seed with `SEED_DEMO=true`
and no owner password, and a throw there would break the unit suite for a reason that has nothing to do
with the code under test. The demo staff and client accounts are created only when their own passwords
are set, in any environment. Every seeded password must pass the same strength rule as a registration.
