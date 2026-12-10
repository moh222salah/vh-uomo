#!/usr/bin/env bash
# Deploy VH Uomo to Netlify.
#
# WHAT YOU MUST PROVIDE
#   1. A Netlify account that owns the site (free tier is enough).
#   2. A personal access token: Netlify -> User settings -> Applications ->
#      Personal access tokens -> New access token. Export it as NETLIFY_AUTH_TOKEN.
#   3. The database. This app talks to Postgres over TCP, so it needs a reachable
#      Postgres URL. Neon (what it runs on today) works unchanged.
#
# Nothing in this app is Vercel-specific: no @vercel/* package, no edge runtime,
# no vercel.json, no VERCEL_ env vars. Netlify runs it through its Next.js
# runtime, and `pg` works because Netlify functions are ordinary Node.
#
# Run once from the repo root:  bash deploy-netlify.sh
set -euo pipefail

: "${NETLIFY_AUTH_TOKEN:?export NETLIFY_AUTH_TOKEN first (Netlify user settings -> Applications)}"
: "${DATABASE_URL:?export DATABASE_URL first (the Postgres connection string)}"

SITE_URL="${SITE_URL:-https://vh-uomo.netlify.app}"
WHATSAPP="${NEXT_PUBLIC_WHATSAPP_NUMBER:-201113903070}"

# The Next.js runtime plugin is what turns the app into Netlify functions.
npm install --no-save @netlify/plugin-nextjs

# Runtime configuration. Set once; repeat only when a value changes.
npx netlify-cli env:set DATABASE_URL "$DATABASE_URL" --scope builds,functions
npx netlify-cli env:set SITE_URL "$SITE_URL" --scope builds,functions
npx netlify-cli env:set NEXT_PUBLIC_WHATSAPP_NUMBER "$WHATSAPP" --scope builds,functions

# Create the site on first run (skip if it already exists), then build and deploy.
npx netlify-cli sites:create --name vh-uomo 2>/dev/null || true
npx netlify-cli deploy --build --prod

# After the first deploy: the app expects the schema to exist. Apply it once with
#   npx tsx scripts/reset-db.mjs        # creates the schema and the seed rows
# and then check the live site with
#   BASE_URL="$SITE_URL" node scripts/live-check.mjs
