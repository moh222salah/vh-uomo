# Decisions — VH Uomo (project 01)

Every open decision taken on the owner's behalf, with the alternative it replaced. The owner
changes any line here with one word; nothing here needs his approval to keep building.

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
