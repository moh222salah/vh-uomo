# Assets

## Photography

Every photograph on the storefront is licensed stock, not the maison's own. All 20 are from
Pexels under the Pexels License (free for commercial use, no attribution required, no resale of
the photograph as-is). The licence and the source page of each file are held as data in
`src/lib/provenance.ts` (`PHOTO_PROVENANCE`) and shown to visitors on `/المصدر`, so the record
travels with the build instead of living only in this file.

- Licence: Pexels License — https://www.pexels.com/license/
- Files: `public/images/*.webp`, generated from the Pexels originals at several widths
- Attribution: not required by the licence; the source page of each photograph is linked from the
  provenance page anyway.

When the maison's own photography arrives, replace the files, drop the matching entries from
`PHOTO_PROVENANCE`, and the provenance page stops reporting them as stock.

## Typefaces

Loaded through `next/font` (self-hosted at build time, no third-party request at runtime):

| Family | Role | Licence |
| --- | --- | --- |
| Noto Sans Arabic | Arabic text and headings | SIL Open Font License 1.1 |
| Fraunces | Latin display | SIL Open Font License 1.1 |
| Inter | Latin text | SIL Open Font License 1.1 |

## Icons and marks

`src/app/icon.svg`, `src/app/apple-icon.png` and `src/app/favicon.ico` are the build's own
monogram. `public/og.png` is the social card generated for this project.

## 3D

There is none. The hero is a photograph of a finished lapel with the pattern pieces cut over it,
and the making section turns through five photographs of the trade, so no 3D model file and no
glTF licence is involved (DECISIONS.md, D-11). If a licensed glTF model ever replaces the
photograph, its licence and source belong in this file first.

## Not in this repository

No client logos, no press logos, no certification marks (SASO, ISO or otherwise) and no
third-party brand assets are used anywhere in the build.
