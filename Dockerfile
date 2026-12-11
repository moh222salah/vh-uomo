# syntax=docker/dockerfile:1
# VH Uomo — production image. `next.config.ts` builds a standalone server bundle, so the
# runtime layer carries only that bundle, the static assets and the public files.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The build does not need a database: every page is dynamic and reads Postgres at request time.
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S vh && adduser -S vh -G vh
COPY --from=builder --chown=vh:vh /app/public ./public
COPY --from=builder --chown=vh:vh /app/.next/standalone ./
COPY --from=builder --chown=vh:vh /app/.next/static ./.next/static
USER vh
EXPOSE 3000
# /robots.txt is answered without touching the database, so an unhealthy check means the
# process itself is gone rather than a database blip.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
