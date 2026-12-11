# VH Uomo — Project Blueprint (Initial)

**Repository:** `moh222salah/vh-uomo`  
**Sector:** Luxury menswear commerce and made-to-measure atelier  
**Markets:** Cairo / confirm additional markets  
**Document status:** Initial scope scaffold. Competitor research, code audit and client approval are still required unless separately evidenced.

## 1. Verified starting point
The current README describes a working Postgres-backed catalogue, variants and stock, cart, checkout, orders, accounts, atelier bookings, VH Privé and staff admin. These are baseline claims from repository documentation and must be re-verified against code and tests.

## 2. Product vision
Create a distinctive, trustworthy, premium digital product that makes the business value immediately clear, helps the intended audience complete its main task with minimal friction, and gives the internal team reliable tools to manage the resulting work.

## 3. Initial functional scope to validate
Premium editorial storefront; collections and product detail; fabric/fit/size guidance; stock-aware cart and checkout; order lifecycle; atelier booking; membership; admin merchandising and order operations.

## 4. Research workstream
Claude must inspect real competitor websites—not just search snippets—and compare global leaders, Dubai/GCC leaders and relevant local competitors. Record URLs, date accessed, observable patterns, strengths, weaknesses and differentiated opportunities. No competitor's brand, copy or assets may be copied.

## 5. Design direction
Develop a sector-specific art direction and design system: responsive layout, semantic typography, disciplined color tokens, refined rounded components, high-quality licensed/original imagery, clear conversion hierarchy, accessible interactions, restrained motion and complete RTL/LTR support where required. Avoid a generic template shared with other portfolio projects.

## 6. Technical approach
Audit the actual repository before choosing or changing frameworks. Preserve a sound stack and existing business logic. Document frontend/backend boundaries, data model, API contracts, authentication, server-side authorization, integrations, environment variable names, deployment and backup strategy. Do not introduce migrations or production changes without review and approval.

## 7. SEO, performance and accessibility
Plan technical SEO, metadata, canonical URLs, sitemap, robots rules, structured data where appropriate, internal linking, localized SEO and content quality. Measure Core Web Vitals and test mobile layouts, keyboard navigation, contrast, focus states and reduced-motion behavior. Report measured results only.

## 8. Security and content integrity
Do not replace working commerce logic or alter pricing, VAT, stock, booking rules, discounts or order state machine without verified requirements and tests.
Additionally, never commit secrets, expose personal/customer data, use unlicensed imagery, or fabricate statistics, awards, client logos, testimonials, regulatory claims or certifications.

## 9. Delivery phases
1. Discovery and repository baseline.
2. Live-site and competitor audit.
3. Product strategy, sitemap and acceptance criteria.
4. Creative direction and design system.
5. Architecture and data/API design.
6. Frontend and backend implementation.
7. Admin and real business workflows.
8. Integrations and content.
9. QA, security, accessibility, SEO and performance.
10. Staging, approved production release and handover.

## 10. Acceptance criteria
- All approved pages and journeys are implemented.
- Forms and actions perform real validated operations.
- Admin access is protected and roles enforced server-side.
- Mobile, desktop and language-direction behavior are verified.
- Build and relevant tests have recorded outcomes.
- SEO, accessibility, security and performance have been reviewed.
- Documentation and changelog are current.
- Git commit and remote state are verified.
- Production is marked verified only after live checks.

## 11. Open decisions
Confirm official brand assets, content owner, approved markets/languages, service/product catalogue, pricing/tax rules, contact details, integrations, hosting, analytics, legal policies, admin roles and final delivery scope before treating this blueprint as approved.
