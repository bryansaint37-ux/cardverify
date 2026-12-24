# Development Guidelines — Card Verify

## Code Quality Standards

### TypeScript
- Strict mode is enabled — no implicit `any`, no loose nulls
- All shared domain types live in `src/types/index.ts` or `src/types/verification-record.ts`
- Inline types for local-only shapes (e.g. `VerifyRequestBody` in route files)
- Use `type` (not `interface`) for object shapes throughout the codebase
- Optional fields use `?` with JSDoc explaining when they are absent
- Discriminated unions for error/issue types:
  ```ts
  type ValidationIssue =
    | { code: "empty" }
    | { code: "too-short"; count: number }
    | { code: "checksum" };
  ```

### Naming Conventions
- Files: `kebab-case.ts` / `kebab-case.tsx`
- React components: `PascalCase`, named exports (no default exports for components)
- Hooks: `use-kebab-case.ts`, function name `useCamelCase`
- Constants: `SCREAMING_SNAKE_CASE` for module-level constants (`PAGE_SIZE`, `DAY_MS`, `BRAND_COLORS`)
- Content arrays: `camelCase` with descriptive suffix (`voucherBrands`, `verificationVoucherBrands`)
- Event handlers: `handle` prefix (`handleDelete`, `handleLogout`)

### Comments and Documentation
- JSDoc on exported types and their fields — especially non-obvious ones
- Inline comments explain *why*, not *what* (e.g. "jamais recalculées par rang, pour qu'un filtre ne repeigne pas les survivantes")
- French is the primary comment language (project is French-first)
- Keep comments concise — one sentence per field is the norm

---

## Architectural Patterns

### Server vs Client Components
- All pages are Server Components by default — no `"use client"` unless required
- `"use client"` is placed at the very top of the file, before imports
- Client components are isolated to interactive leaves: forms, dashboards, toggles
- Server pages pass data as props to client components (e.g. `initialRecords` prop pattern)

### Pure Business Logic
- `src/lib/` contains only pure functions with no side effects
- Validation functions (`validateCard`, `validateVoucherFormat`) are stateless and reusable
- No React imports in `lib/` — these are framework-agnostic utilities

### Custom Hooks
- Hooks encapsulate all state + derived values for a feature
- Use `useMemo` for every derived value to avoid recomputation:
  ```ts
  const brand = useMemo(() => detectBrand(rawDigits), [rawDigits]);
  const displayValue = useMemo(() => formatCardNumber(rawDigits, brand), [rawDigits, brand]);
  ```
- Use `useCallback` for stable function references passed as props
- Return a plain object (not array) from hooks, with JSDoc on each field

### Content / Data Files
- Static data lives in `src/content/` as typed constants, not in components
- Each brand is defined as a named `const` first, then collected into arrays:
  ```ts
  const transcash: VoucherBrand = { ... };
  export const voucherBrands: VoucherBrand[] = [transcash, pcs, ...];
  ```
- Separate exports for subsets: `voucherBrands` (display) vs `verificationVoucherBrands` (API)
- A `default*` export names the fallback item (`defaultVoucherBrand`)

### API Routes
- Route files export named HTTP method functions (`POST`, `GET`, etc.)
- Always validate every field of the request body individually with explicit type guards
- Return early with `NextResponse.json({ status: "error", message: t(...) }, { status: 4xx })` on each validation failure
- All user-facing messages come from `getTranslations()` — never hardcoded strings
- Wrap the entire handler body in try/catch; return 500 with translated message on unexpected errors
- Nested try/catch for JSON parsing specifically (separate 400 for malformed body)

### i18n
- Server components: `const t = await getTranslations("namespace")`
- Client components: `const t = useTranslations("namespace")`
- Locale detection: `const locale = await getLocale()` (server) / `useLocale()` (client)
- Never hardcode user-visible strings — always use translation keys
- Translation namespace matches the page/component name (e.g. `"dashboardPage"`, `"api"`)

---

## UI Patterns

### Tailwind CSS v4
- No `tailwind.config.js` — theme tokens defined in `globals.css` with `@theme`
- Semantic color tokens used throughout: `text-ink-1`, `text-ink-2`, `text-ink-4`, `bg-app`, `text-accent`, `focus:ring-accent`
- `glass` is a custom utility class for glassmorphism panels
- Responsive layout uses Tailwind grid: `grid gap-4 sm:grid-cols-2 lg:grid-cols-4`
- Spacing uses `space-y-*` for vertical stacks, `gap-*` for grids

### Component Composition
- UI primitives in `src/components/ui/` are thin, prop-driven, no business logic
- Feature components in `src/components/verify/` and `src/components/dashboard/` compose UI primitives
- Props use inline type annotations for simple shapes, named types for complex ones

### Accessibility
- All interactive elements have visible focus rings (`focus:ring-2 focus:ring-accent`)
- Form inputs have associated `<label>` with `htmlFor` matching `id`
- Icon-only buttons include accessible text or `aria-label`
- `aria-live` regions for dynamic results

### Charts / Data Visualization
- Brand colors are fixed per brand identity (never computed by rank) to prevent color reassignment on filter
- Colors defined as a `Record<string, string>` constant at module level
- Chart data shaped as `BarDatum[]` with `{ key, label, value, color }`

---

## State Management Patterns (Client Components)

- Local `useState` for UI state (filters, pagination, loading flags)
- `useMemo` for all derived/filtered data — stats, charts, and table all derive from the same filtered array for consistency
- Page resets when filter changes:
  ```ts
  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);
  ```
- Optimistic UI for deletes: remove from local state immediately after successful fetch
- Loading state per-item (`deletingId: string | null`) not global boolean

---

## SEO Patterns

- `buildMetadata()` from `src/lib/seo.ts` is used in every page's `generateMetadata()`
- JSON-LD is injected inline via `<script type="application/ld+json" dangerouslySetInnerHTML=...>`
- Breadcrumb JSON-LD uses `breadcrumbJsonLd()` helper with translated labels
- `buildMetadata` accepts `{ title, description, path, keywords, locale }`

---

## Security Patterns

- Security headers set globally in `next.config.ts` (X-Frame-Options: DENY, no payment permissions)
- Admin routes protected by session cookie checked server-side
- Public API routes never write user input to DB (by design — only the POST /api/verify route does, and it's intentional for demo data)
- No credentials or secrets in source — use `.env` with documented variable names
