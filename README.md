<div align="center">
<img src="docs/assets/readme-banner.svg" alt="VH Uomo — animated 3D tailoring identity" width="100%">
<h1>VH Uomo</h1><strong>Luxury Menswear · Ready-to-Wear · Made-to-Measure · VH Privé</strong>
<p><a href="https://vh-uomo.vercel.app">Live boutique ↗</a> · <a href="ARCHITECTURE.md">Architecture</a> · <a href="CHANGELOG.md">Changelog</a></p>
<img src="https://img.shields.io/github/actions/workflow/status/moh222salah/vh-uomo/ci.yml?branch=main&label=CI" alt="CI">
<img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" alt="Next.js">
<img src="https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql" alt="PostgreSQL">
</div>

A bilingual luxury menswear commerce platform for a Cairo maison.

### Experience
- Curated collections, product variants, fabrics and live stock.
- Secure cart, checkout, order lifecycle and returns.
- Made-to-measure atelier appointments and VH Privé membership.
- Client accounts and a protected staff console for orders, stock, products, appointments and audit history.

**Stack:** Next.js 16 · React 19 · TypeScript · PostgreSQL · Three.js · Vitest · Playwright

### Run locally
**Node.js 22.5+** and PostgreSQL are required.

```bash
npm ci
cp .env.example .env
# Set DATABASE_URL and SEED_OWNER_PASSWORD
npm run dev
```

### Verify
```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

**Live:** [vh-uomo.vercel.app](https://vh-uomo.vercel.app) · **Docs:** [Security](SECURITY.md) · [Content needs](CONTENT_NEEDS.md) · [Assets & licences](ASSETS.md) · [Decisions](DECISIONS.md) · [Backup](docs/BACKUP.md)

> Payment gateways, transactional email and maison-owned photography still require owner/provider inputs. See [CONTENT_NEEDS.md](CONTENT_NEEDS.md).