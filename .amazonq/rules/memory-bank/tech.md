# Technology Stack — Card Verify

## Core Stack
| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | ^15.5.23 |
| Language | TypeScript | 5.9.2 |
| UI Library | React | 19.1.1 |
| Styling | Tailwind CSS v4 | 4.1.13 |
| i18n | next-intl | ^4.14.9 |
| Animation | framer-motion | ^13.0.0 |
| Icons | lucide-react | ^1.30.0 |
| ORM | Prisma | ^6.19.3 |
| Database | PostgreSQL (via Prisma / Neon) | — |
| Runtime | Node.js | >=20.9.0 |

## Build & Tooling
- PostCSS via `@tailwindcss/postcss` 4.1.13
- ESLint 9 flat config (`eslint.config.mjs`) with `eslint-config-next`
- TypeScript strict mode, `@/*` path alias pointing to `src/`
- `prisma generate` runs automatically on `postinstall`

## Development Commands
```bash
npm install          # install deps + generate Prisma client
cp .env.example .env # configure environment
npm run db:migrate   # create/apply Prisma migrations (creates prisma/dev.db)
npm run db:reset     # reset DB and re-seed
npm run dev          # dev server at http://localhost:3000
npm run build        # production build
npm run start        # serve production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit (no emit)
```

## Environment Variables
| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | — | Canonical URL for SEO/metadata |
| `ADMIN_PASSWORD` | `Le-king` | Admin panel password (change in production) |
| `ADMIN_SESSION_SECRET` | — | Session signing secret (change in production) |
| `DATABASE_URL` | — | PostgreSQL connection URL |
| `DATABASE_URL_UNPOOLED` | — | Direct PostgreSQL connection URL for Prisma migrations |

## Key Configuration Details

### next.config.ts
- `reactStrictMode: true`
- `poweredByHeader: false`
- `compress: true`
- `outputFileTracingRoot` anchored to project root
- `experimental.optimizePackageImports: ["@/components"]`
- Security headers on all routes: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (camera, mic, geolocation, payment all denied)
- next-intl plugin wraps config via `createNextIntlPlugin("./src/i18n/request.ts")`

### Tailwind v4
- Uses `@theme` directive in `globals.css` (no `tailwind.config.js`)
- PostCSS integration via `postcss.config.mjs`

### TypeScript
- `strict: true`
- Path alias: `@/*` → `./src/*`
- Module: `ESNext`, `moduleResolution: bundler`

### Prisma Schema
- Provider: `postgresql`
- Database: Neon PostgreSQL
- Single model: `VerifiedSubmission` (verification records for admin panel)

## i18n Architecture
- 7 supported locales: `fr`, `en`, `de`, `es`, `it`, `nl`, `pt`
- Default locale: `fr`
- Translation files: `messages/{locale}.json`
- Locale detection: middleware reads `Accept-Language` header once, writes to cookie (`NEXT_LOCALE`, 1-year maxAge, `sameSite: lax`)
- No URL prefix — all routes are locale-agnostic
- Server usage: `getLocale()` + `getTranslations("namespace")` from `next-intl/server`
