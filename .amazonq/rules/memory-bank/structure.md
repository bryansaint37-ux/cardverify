# Project Structure — Card Verify

## Root Layout
```
cardverify/
├── src/                    # All application source code
├── prisma/                 # Prisma schema + SQLite migrations + dev.db
├── messages/               # i18n translation files (fr, en, de, es, it, nl, pt)
├── public/logos/           # Brand logo images (jpg)
├── next.config.ts          # Next.js config + next-intl plugin + security headers
├── postcss.config.mjs      # Tailwind v4 PostCSS integration
├── eslint.config.mjs       # ESLint flat config (next/core-web-vitals)
└── tsconfig.json           # Strict TypeScript + @/* alias
```

## src/ Directory
```
src/
├── app/                    # Next.js App Router — routes and special files
│   ├── layout.tsx          # Root layout, global metadata, JSON-LD
│   ├── page.tsx            # Home page (marketing)
│   ├── globals.css         # Tailwind v4 @theme + base styles
│   ├── icon.svg            # Favicon (file convention)
│   ├── manifest.ts         # PWA manifest
│   ├── sitemap.ts          # Generated sitemap.xml
│   ├── robots.ts           # Generated robots.txt
│   ├── opengraph-image.tsx # OG image generated at build
│   ├── loading.tsx         # Loading skeleton
│   ├── error.tsx           # Client error boundary
│   ├── not-found.tsx       # 404 page
│   ├── verifier/           # Gift card verification demo (/verifier)
│   ├── verification/       # Luhn algorithm demo (/verification)
│   ├── algorithme/         # Algorithm documentation
│   ├── dashboard/          # Admin dashboard (protected)
│   ├── admin/              # Admin login page
│   ├── api/verify/         # POST /api/verify — voucher validation endpoint
│   ├── api/admin/          # Admin API routes
│   ├── contact/
│   ├── mentions-legales/
│   └── confidentialite/
│
├── components/
│   ├── ui/                 # Reusable primitives
│   │   ├── button.tsx      # Button, ButtonLink
│   │   ├── card.tsx        # Card, CardHeader, CardTitle, CardBody, CardFooter
│   │   ├── badge.tsx
│   │   ├── alert.tsx
│   │   ├── container.tsx
│   │   ├── section.tsx     # Section, SectionHeading
│   │   ├── icon.tsx        # Internal SVG icon set
│   │   ├── input-code.tsx  # Voucher code input
│   │   ├── card-selector.tsx
│   │   ├── result-card.tsx
│   │   ├── bar-chart.tsx
│   │   ├── pagination.tsx
│   │   ├── loading.tsx
│   │   └── reveal.tsx      # Framer Motion reveal animation
│   ├── layout/
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   ├── logo.tsx
│   │   ├── mobile-nav.tsx
│   │   └── language-switcher.tsx
│   ├── marketing/
│   │   ├── voucher-hero.tsx
│   │   ├── voucher-brands-grid.tsx
│   │   └── voucher-presentation.tsx
│   ├── verify/
│   │   ├── card-form.tsx         # Client component — Luhn demo form
│   │   ├── card-preview.tsx
│   │   ├── result-panel.tsx
│   │   ├── luhn-steps.tsx
│   │   ├── sample-numbers.tsx
│   │   ├── voucher-check-demo.tsx  # Client component — voucher verification
│   │   └── voucher-preview.tsx
│   ├── dashboard/
│   │   ├── verification-dashboard.tsx
│   │   ├── verification-table.tsx
│   │   └── stat-tile.tsx
│   ├── admin/
│   │   └── admin-login-form.tsx
│   └── theme/
│       ├── theme-provider.tsx
│       └── theme-toggle.tsx
│
├── config/
│   ├── site.ts             # Site identity, SEO source of truth
│   └── nav.ts              # Main nav + footer nav items
│
├── content/
│   └── vouchers.ts         # Voucher brand definitions (7 brands)
│
├── hooks/
│   └── use-card-input.ts   # Card input state, formatting, validation
│
├── i18n/
│   ├── locales.ts          # Supported locales, cookie name, Accept-Language matching
│   ├── request.ts          # next-intl server config
│   └── actions.ts          # Server actions for locale switching
│
├── lib/
│   ├── luhn.ts             # Luhn algorithm + check digit calculation
│   ├── card-brands.ts      # IIN table, lengths, test numbers
│   ├── card-formats.ts     # Card format helpers
│   ├── validate-card.ts    # Orchestrates format + brand + Luhn checks
│   ├── validate-voucher.ts # Voucher-specific validation
│   ├── format.ts           # Digit grouping, masking
│   ├── seo.ts              # buildMetadata() + JSON-LD helpers
│   ├── utils.ts            # cn(), onlyDigits(), slugify()
│   ├── prisma.ts           # Prisma client singleton
│   └── admin-auth.ts       # Admin session/auth helpers
│
├── types/
│   ├── index.ts            # Shared domain types
│   └── verification-record.ts
│
└── middleware.ts            # Locale detection from Accept-Language → cookie
```

## Architectural Patterns

### Server-first rendering
All pages are React Server Components by default. Client components are limited to interactive forms (`card-form.tsx`, `voucher-check-demo.tsx`) and UI that requires browser APIs.

### Validation pipeline (3 independent checks)
`validate-card.ts` orchestrates: **Format** → **Brand/IIN** → **Luhn checksum**. Each check is a pure function with no side effects.

### i18n — cookie-based, no URL prefix
Locale is detected once from `Accept-Language` by middleware, stored in a cookie for 1 year. `next-intl` reads it server-side via `getLocale()` / `getTranslations()`. No URL segments like `/fr/...`.

### Admin panel isolation
The `/admin` and `/dashboard` routes use password-based session auth (`admin-auth.ts`). The public `/api/verify` route intentionally never writes to the database.

### SEO
`buildMetadata()` in `lib/seo.ts` is the single source for all page metadata. JSON-LD structured data is injected inline in each page's JSX.
