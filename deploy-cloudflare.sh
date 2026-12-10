#!/usr/bin/env bash
# Deploy VH Uomo to Cloudflare Workers (the OpenNext adapter).
#
# WHAT YOU MUST PROVIDE
#   1. A Cloudflare account.
#   2. An API token with Workers Scripts:Edit and Workers KV/Assets permissions:
#      dash.cloudflare.com -> My Profile -> API Tokens -> Create Token.
#      Export it as CLOUDFLARE_API_TOKEN, and your account id as CLOUDFLARE_ACCOUNT_ID.
#   3. A Hyperdrive configuration pointing at the Postgres database. Workers cannot
#      open a plain TCP connection to Postgres, so Hyperdrive is the bridge:
#        npx wrangler hyperdrive create vh-uomo --connection-string="$DATABASE_URL"
#      Put the returned id into wrangler.jsonc as `hyperdrive[0].id`, and set
#      CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE for local runs.
#
# This is the heavier of the two moves. Netlify and Render need no adapter; this
# one needs OpenNext plus Hyperdrive because the data layer is `pg` over TCP.
#
# Run once from the repo root:  bash deploy-cloudflare.sh
set -euo pipefail

: "${CLOUDFLARE_API_TOKEN:?export CLOUDFLARE_API_TOKEN first (dash.cloudflare.com -> API Tokens)}"
: "${CLOUDFLARE_ACCOUNT_ID:?export CLOUDFLARE_ACCOUNT_ID first (right-hand column of the Workers dashboard)}"
: "${DATABASE_URL:?export DATABASE_URL first (the Postgres connection string)}"

npm install --no-save @opennextjs/cloudflare wrangler

# Runtime configuration as Worker secrets (never in the repo).
npx wrangler secret put DATABASE_URL
npx wrangler secret put SITE_URL
npx wrangler secret put NEXT_PUBLIC_WHATSAPP_NUMBER

# Build the Worker bundle, then deploy it.
npx opennextjs-cloudflare build
npx wrangler deploy

# After the first deploy, apply the schema once and check the live site:
#   npx tsx scripts/reset-db.mjs
#   BASE_URL="https://vh-uomo.<account>.workers.dev" node scripts/live-check.mjs
