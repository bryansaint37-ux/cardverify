# Product Overview — Card Verify

## Purpose
Card Verify is a pedagogical demonstration of the Luhn algorithm and gift card / voucher verification. It is **not** a real banking service — no data is transmitted, logged, or stored from public users. All computation runs client-side in the browser.

The project has evolved beyond its original Luhn demo to include a full **gift card (voucher) verification flow** supporting 7 card brands.

## Key Features
- Interactive Luhn algorithm demonstration with step-by-step breakdown
- Gift card / voucher code verification (7 brands: Neosurf, Paysafecard, PCS, Steam, Transcash, etc.)
- Multi-language UI (7 locales: fr, en, de, es, it, nl, pt) via next-intl, cookie-based, no URL prefix
- Card brand detection from IIN prefix
- Admin dashboard (password-protected) with SQLite-backed verification records (fictitious data only)
- Full SEO: per-page metadata, sitemap.xml, robots.txt, JSON-LD structured data, OG image
- PWA manifest

## Target Users
- Developers and students learning about the Luhn algorithm
- Educators demonstrating card number validation
- Developers exploring Next.js 15 App Router patterns

## Use Cases
1. Verify whether a gift card code passes format + brand + checksum validation
2. Understand the Luhn algorithm step by step
3. Browse the algorithm documentation page
4. Admin: view/search/filter/delete fictitious verification records

## Important Constraints
- The public `/verifier` form and `/api/verify` route **never write to the database** — by design
- Admin panel uses fictitious seed data only
- For real payment flows, a PCI DSS-certified provider with hosted fields must be used
