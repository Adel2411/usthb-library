# 12 — Quality: testing, performance, accessibility, SEO, privacy, security

## 1. Test strategy

| Layer | Tool | What | When |
|---|---|---|---|
| Content | `pnpm validate` (Zod + integrity) | every YAML/JSON file; refs, inherits, targets, unique IDs | CI, pre-deploy, sync |
| Unit | Vitest | `drive.ts` normalization, resource IDs/dedup, `pick()`, `forms.ts` prefill URLs, storage store, catalog builder, i18n key parity | CI |
| Search | Vitest | golden queries ([06-search.md](06-search.md) §8), p95 latency | CI |
| Sync | Vitest | `sync-resources` against fixture CSVs: valid rows, rejects (bad URL, unknown module, contact info in credit), empty-sheet guard | CI |
| E2E | Playwright (Chromium; WebKit for iOS-like checks) | flows F-A … F-G, theme and locale switching, my track, favorites, offline, update toast | CI on PR (against `out/` served with the base path) |
| Accessibility | `@axe-core/playwright` | home, track-year, module, favorites, palette open; both themes | CI |
| Performance | Lighthouse CI (`@lhci/cli`) | budgets below on 3 page types, mobile emulation | CI on `main` |

Coverage target: 90 %+ for `src/lib/**` and `scripts/**`. UI is covered by e2e rather than coverage numbers.

## 2. Performance budgets

| Metric (mobile, Moto G Power, slow 4G) | Budget |
|---|---|
| LCP | ≤ 1.8 s |
| INP | ≤ 100 ms |
| CLS | ≤ 0.02 |
| First-load JS (home, gzip) | ≤ 150 KB |
| Total transfer (home, first visit, gzip, excluding the SW background precache) | ≤ 300 KB |
| Search index (per locale, gzip) | ≤ 100 KB |
| Catalog (gzip) | ≤ 200 KB |
| Lighthouse Performance / A11y / Best Practices / SEO | ≥ 95 each |

How the budgets are met:

- Server Components everywhere. Client islands are small and lazy (palette, track picker sheet).
- No images in the module grid (CSS gradients). One SVG hero illustration, inlined.
- `next/font` self-hosted Geist, latin subsets, `display: swap` with metric fallback (no CLS).
- The search index and catalog are fetched on idle, never on the critical path.
- `@base-ui/react` and `lucide-react` are imported per component/icon.

## 3. Accessibility

WCAG 2.2 AA. Details in [08-design-system.md](08-design-system.md) §7. Manual check before launch: keyboard-only pass, VoiceOver (iOS) and TalkBack (Android) pass on home → module → open, 200 % zoom, and the forced-colors mode.

## 4. SEO

Students often search Google for "THL USTHB td". Every module page is a crawlable static page.

- `generateMetadata` per page:
  - Module: title "THL — Théorie des langages · L2 ACAD · USTHB Library"; description "Cours, TD, TP et examens de Théorie des langages (L2 ACAD, USTHB), partagés par les étudiants."
  - Canonical URL, `alternates.languages` (fr, en, x-default).
- `app/sitemap.ts` (static) lists every page in both locales with `lastModified` = last resource `addedAt` for module pages.
- `app/robots.ts` allows all; it points to the sitemap. `/offline/` pages are `noindex`.
- One static Open Graph image for the site (1200 × 630, in `public/`). Per-page OG generation is a P2 nice-to-have (it would need build-time image rendering).
- Structured data (P2): `BreadcrumbList` JSON-LD on track and module pages (see the Next.js JSON-LD guide).

## 5. Privacy

- No analytics, no tracking pixels, no third-party scripts, no cookies. So no consent banner is needed.
- All personal state stays in `localStorage` on the device. The About page says so: "Tes favoris et ton parcours restent sur ton appareil."
- External requests from the app: none at runtime except the user's own clicks on Google Drive / Google Forms links.
- Google Forms collects no email addresses ([05-contribution-pipeline.md](05-contribution-pipeline.md) §2).

## 6. Security

The site has no server, no secrets and no user input stored by us, so the attack surface is small. Remaining concerns:

| Concern | Control |
|---|---|
| Malicious URLs in resources | Human moderation + Drive/Docs host allow-list + `https` only + normalization; links rendered as plain `<a href>` (never `dangerouslySetInnerHTML`) with `rel="noopener noreferrer"` |
| XSS through titles/credits | React escapes text; sync strips control characters and enforces lengths; no Markdown/HTML rendering of user content |
| Supply chain | `pnpm install --frozen-lockfile`; Dependabot for npm and Actions; minimal dependencies; pinned Action majors |
| Content Security Policy | `<meta http-equiv="Content-Security-Policy">` in the root layouts: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'`. `'unsafe-inline'` is required for Next.js inline bootstrap scripts and the theme script, unless hashes are added (P2). `frame-ancestors` cannot be set from a meta tag; that is a known limit of header-less static hosting. |
| Service worker scope | Registered at the base path scope only; same-origin caching only |
| Workflow security | Sync job has `contents: write` only; deploy job has `pages: write` + `id-token: write` only; no `pull_request_target`; no secrets exist |

## 7. Code conventions

- TypeScript `strict`, `noUncheckedIndexedAccess`; no `any`.
- ESLint (`eslint-config-next` core-web-vitals + TypeScript) with the RTL-safe class rule and the no-JSX-literal rule ([10-i18n.md](10-i18n.md) §9).
- Imports via `@/*`.
- Server-only modules start with `import "server-only"` (content loaders, dictionaries).
- Conventional Commits (`feat:`, `fix:`, `chore(data):`, `docs:`).
- One PR per phase task; CI must be green.

## 8. Observability without analytics

- Pipeline health: Action job summaries (added/removed/rejected), GitHub email on failures.
- Data health: the weekly link-check issue; the "Reports" tab in the Sheet.
- Client errors: none collected (privacy). An error boundary shows a friendly message with a GitHub issue link containing the page URL and error message, prefilled but sent only if the user chooses to.
