# 14 — Implementation phases (scaffold → production MVP)

Status: PRD approved on 2026-11-28. Phase 0 done (2026-11-28). Phase 1 done (2026-11-28): 18 tracks, 417 modules (325 still `inferred`/`unknown`, see B1). Phase 2 done (2026-11-28): tokens, themes, FR/EN routing, shell, components, gallery at `/fr/dev/ui/`. Phase 3 done (2026-11-28): home, faculty, track, track-year and module pages (955 HTML files), filters, SEO. Phase 4 done (2026-11-28): MiniSearch index per locale (~30 KB gzip), hero search, ⌘K palette, golden-query tests. Phase 5 done (2026-11-28): my track (home + search boost), favorites, recents — `src/features/personal/`. Phase 6 code done (2026-11-28): prefilled form links (fallback to Contribute page until B2), report menu, Contribute/About pages, sync script + workflow; end-to-end dry runs wait for B2. Phase 7 done (2026-11-28): manifest, Serwist service worker (`scripts/build-sw.ts`), offline renderer, update toast, offline pill, install card, my-track warm-up; update flow and device installs are verified in Phase 8. Phase 8 code done (2026-11-28): CSP, error boundary, leaner precache, WebKit QA, live Lighthouse 99–100; launch waits on track B. This plan takes the repository from the current scaffold to a production MVP on GitHub Pages, ready for USTHB Computer Science students.

## Principles of the plan

1. **Deploy from day one.** Phase 0 ships a placeholder to GitHub Pages. Every later phase ends deployed. Base-path, static-export and Pages problems surface in the first hour, not at launch.
2. **Data before UI.** The content layer (schemas, taxonomy, loaders) is the foundation every page reads. It comes before any page.
3. **Vertical slices.** Each phase ends with something usable and demoable, behind green CI.
4. **Non-code work runs in parallel.** Forms, the Sheet, moderators and seed drives take calendar time. They start early, on a separate track (B), so content exists at launch.
5. **Each phase has an exit checklist.** A phase is done only when every box is checked, CI is green and the deploy is live.
6. **Long audits run once, at the end.** Lighthouse, cross-device QA and manual accessibility passes are slow; they all happen in Phase 8 (fast checks — lint, types, unit, e2e, axe — still run every phase).

## Overview

| Phase | Name | Outcome | Depends on | Effort* |
|---|---|---|---|---|
| 0 | Foundations and CI/CD | Clean scaffold, tooling, CI, live placeholder on GitHub Pages | — | S (0.5–1 d) |
| 1 | Content layer | All taxonomy in YAML, schemas, validation, queries, data endpoints | 0 | L (2 d) |
| 2 | Design system, shell and i18n | Tokens, themes, fonts, components, app shell, FR/EN routing | 0 | L (2 d) |
| 3 | Browse pages | Home, faculty, track, track-year, module pages; SEO | 1, 2 | L (2 d) |
| 4 | Search | MiniSearch index, hero search, ⌘K palette, ranking tests | 3 | M (1 d) |
| 5 | Personalization | My track, favorites, recents, favorites page | 3 | M (1 d) |
| 6 | Contribution pipeline | Prefilled forms, report flow, sync script and workflow, Contribute and About pages | 1, 3 (+ track B) | M (1.5 d) |
| 7 | PWA and offline | Manifest, service worker, offline renderer, install and update flows | 3, 4, 5 | L (2 d) |
| 8 | Hardening and launch | A11y, performance, security, cross-device QA, seed content, go-live | all | M (1.5 d) |

\* Focused work for one developer pairing with an AI assistant. Calendar time depends mostly on track B.

Phases 1 and 2 are independent and can run in parallel. So can phases 4, 5 and 6 once phase 3 is done.

```
P0 ──┬── P1 ──┐
     └── P2 ──┴── P3 ──┬── P4 ──┐
                       ├── P5 ──┼── P7 ── P8 ── launch
                       └── P6 ──┘
Track B (non-code): B1 confirm modules ─ B2 Google account/forms/sheet ─ B3 moderators ─ B4 seed drives
```

---

## Phase 0 — Foundations and CI/CD

**Goal:** a clean, opinionated base where every later change is checked and deployed automatically.

Tasks:

- Remove scaffold leftovers (`public/{next,vercel,file,globe,window}.svg`, demo `page.tsx` content). Set `layout.tsx` metadata to USTHB Library.
- Create the folder structure from [03-architecture.md](03-architecture.md) §3 (empty modules with `index.ts` only where needed).
- `src/lib/base-path.ts` (`withBase()`), `src/config/site.ts` (name, URLs, placeholders for forms).
- TypeScript: `strict`, `noUncheckedIndexedAccess`. Add `typecheck` script.
- ESLint: core-web-vitals + TypeScript config; add the RTL-safe class rule ([10-i18n.md](10-i18n.md) §8).
- Vitest (unit) and Playwright (e2e) set up with one smoke test each. Scripts: `test`, `e2e`, `preview` (serve `out/` with the base path).
- GitHub Actions: `ci.yml` (lint, typecheck, test, build, e2e smoke) and `deploy.yml` ([11-deployment.md](11-deployment.md) §3). Enable Pages (Source: GitHub Actions).
- Dependabot for npm and GitHub Actions.
- Placeholder home page: logo + "Bientôt disponible / Coming soon".

Exit checklist:

- [x] `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` pass locally and in CI
- [x] <https://adel2411.github.io/usthb-library/> shows the placeholder, with favicon and assets loading under the base path
- [x] A PR shows the CI check; merging to `main` deploys automatically

## Phase 1 — Content layer

**Goal:** every program, track, year, semester and module of the faculty exists as validated data, with build-time queries and the static data endpoints.

Tasks:

- `src/lib/content/schemas.ts`: all Zod schemas from [04-data-model.md](04-data-model.md) (primitives, Faculty, Track, ModuleDef/ModuleEntry, Resource, ResourceFile, Catalog).
- `src/lib/drive.ts`: Drive URL parsing/normalization + exhaustive unit tests.
- `src/lib/content/ids.ts`: deterministic resource IDs + dedup + tests.
- Content files: `content/faculties.yaml`, `informatique/faculty.yaml`, and **all track YAMLs** from [02-academic-taxonomy.md](02-academic-taxonomy.md): `licence-l1`, `licence-acad`, `licence-isil`, `licence-sigl`, `licence-gtr` (archived), `ing-tc`, `ing-soft`, `ing-sec`, `ing-ia`, the 8 masters, `master-mind` (archived). Each module has `confidence`, aliases for search, and English names where known.
- `content/resources/informatique.json`: empty generated file (`count: 0`), plus fixture resource files under `tests/fixtures/` for development and tests.
- `src/lib/content/load.ts` (fs + yaml + Zod, memoized) and integrity checks ([04-data-model.md](04-data-model.md) §3.4).
- `src/lib/content/queries.ts` and `generateStaticParams` helpers.
- `scripts/validate-content.ts` → `pnpm validate`; added to CI.
- Static endpoints: `/data/catalog.json`, `/data/modules.csv` (route handlers, `force-static`).
- Dev flag: `USE_FIXTURES=1` loads the fixture resources, so pages can be built and reviewed with realistic data before real submissions exist.

Exit checklist:

- [x] `pnpm validate` passes; a broken ref, duplicate ID or bad semester fails with a clear message (tested)
- [x] Drive normalization and resource ID tests pass (≥ 95 % coverage on `src/lib`)
- [x] `out/data/catalog.json` and `out/data/modules.csv` are produced by the build and deployed
- [x] Module count per track matches the taxonomy doc

Track B starts here: **B1** — send the "to confirm" list ([02-academic-taxonomy.md](02-academic-taxonomy.md) §7) to class representatives. Answers flow into the YAML by PR whenever they arrive.

## Phase 2 — Design system, shell and i18n

**Goal:** the app looks and feels like USTHB Library in both themes and both languages, with an empty but complete shell.

Tasks:

- Tokens in `globals.css` (`@theme inline`), dark default + light ([08-design-system.md](08-design-system.md) §4). Contrast check script on the token table.
- Fonts: Geist Sans + Geist Mono via `next/font`.
- No-flash theme script; `ThemeToggle` (dark / light / system).
- i18n: `[locale]` root layout, `(root)` redirect page, dictionaries `fr.json` / `en.json`, `getDictionary`, `I18nProvider`, `pick()`, `LocaleSwitcher`, key-parity test ([10-i18n.md](10-i18n.md)).
- Base UI + lucide-react installed. Components: `Button`, `IconButton`, `TypeChip`, `YearBadge`, `ModuleTile` (deterministic gradients), `CollectionCard`, `ResourceRow`, `SemesterSection`, `PageHeader`, `Breadcrumbs`, `EmptyState`, notices (confidence, archived, reported).
- `AppShell`: sticky sidebar (desktop/tablet), top bar + drawer (phone), bottom CTA card, footer with disclaimer. Skip link, landmarks.
- Not-found pages (localized 404 + `out/404.html`).
- A hidden `/[locale]/dev/ui/` component gallery page (excluded from the sitemap, `noindex`) for visual review of every component and state.

Exit checklist:

- [x] Shell correct at 375, 810, 1200 and 1440 px widths, both themes, no horizontal scroll
- [x] `/` redirects to `/fr/` or `/en/` by saved choice or browser language; switching locale keeps the current page
- [x] No theme flash on reload; axe reports no violations on the gallery page in both themes
- [x] Logical (RTL-safe) utilities only; lint rule enforced

## Phase 3 — Browse pages

**Goal:** a student can browse from home to any module and open its Drive links. This is the core product without search or personalization.

Tasks:

- Home: hero (search input as a static placeholder until phase 4), "Parcourir" program cards with track chips, contribute banner.
- Faculty page `/{locale}/informatique/`.
- Track page: year cards (inherited years with a "Tronc commun" badge), track-level collections.
- Track-year page: collections + semester sections with module tiles and counts.
- Module page: header (code, name, slots, "also in"), `FilterBar` (type chips with counts, academic year select; client component), resource list sorted per spec, year collections, empty state.
- Archived tracks/modules under "Ancien programme".
- `generateMetadata` for every page (titles, descriptions, canonical, hreflang); `sitemap.ts`, `robots.ts`; static OG image.
- E2E: browse flow F-B ([09-ux-flows.md](09-ux-flows.md)) with fixture data.

Exit checklist:

- [x] Every track, year and module URL from the taxonomy builds (count checked in a test)
- [x] Home → module → "Ouvrir ↗" in ≤ 3 clicks; Drive links open in a new tab with `noopener noreferrer`
- [x] Pages work with JavaScript disabled (browsing and links)
- [x] Lighthouse mobile ≥ 95 on home, track-year and module pages (live: 100/100/100/100; module page performance 98)

## Phase 4 — Search

**Goal:** typing a code or name finds the module instantly, from the home page or anywhere with ⌘K.

Tasks:

- Shared `searchOptions` (tokenizer, accent folding, stopwords, compact codes, boosts) ([06-search.md](06-search.md)).
- Route handler `/data/[locale]/search.json` (serialized MiniSearch index).
- Client engine: lazy idle load, singleton, compact-query merge, AND→OR fallback, ranking adjustments, result grouping.
- Hero search with inline results and keyboard navigation.
- `CommandPalette` (cmdk + Base UI Dialog): ⌘K / Ctrl+K / `/`, phone full-screen sheet, empty-query commands.
- Golden-query and latency tests.

Exit checklist:

- [x] All golden queries return the expected first result
- [x] Index ≤ 100 KB gzip per locale (latency measured in Phase 8)
- [x] Palette fully keyboard operable; axe clean with the palette open

## Phase 5 — Personalization

**Goal:** a returning student lands on their own modules; favorites and recents work.

Tasks:

- `src/lib/storage.ts` typed store (`useSyncExternalStore`, versioned keys, Zod-validated reads, cross-tab sync).
- `TrackPicker` (Program → Track → Year), inline home card, sidebar entry, "Définir comme mon parcours" on track-year pages, palette command.
- Home "Tes modules" block with automatic current semester (Sep–Jan odd, Feb–Jul even) and a switch.
- Search boost for my track (wire into phase 4 ranking).
- `FavoriteButton` on tiles, module headers and resource rows; favorites page resolved from `catalog.json`.
- Recents (last 10 opened resources) on home.
- E2E: flows F-C and F-D.

Exit checklist:

- [x] Setting my track changes the home page and search ranking; survives reload; syncs across tabs
- [x] Favorites and recents survive reload; stale IDs disappear cleanly
- [x] No hydration warnings in the console

## Phase 6 — Contribution pipeline

**Goal:** students can submit and report links; moderators approve in the Sheet; the site updates on its own.

Prerequisite from track B: **B2** — project Google account, Form A, Form B and the Sheet created following [05-contribution-pipeline.md](05-contribution-pipeline.md) (the Sheet's `Modules` tab imports the deployed `/data/modules.csv` from phase 1).

Tasks:

- Fill real form URLs and entry IDs in `site.ts`; `src/lib/forms.ts` prefill builders + tests (labels match form options).
- "Ajouter une ressource" buttons (module page, track-year page, sidebar card) with the right prefill. "Signaler un problème" in the resource row menu.
- Contribute page and About page (how it works, moderators, official links, disclaimer, takedown contact).
- `scripts/sync-resources.ts` with fixture-CSV tests (valid rows, rejects, empty-sheet guard, contact-info filter).
- `sync-resources.yml` (cron + manual, calls reusable deploy) and repository variable `RESOURCES_CSV_URL`.
- Moderator guide in the Sheet and on the About page.

Exit checklist:

- [ ] End-to-end dry run: submit a test link through Form A → approve in the Sheet → run the workflow → link visible on the live module page
- [ ] Report a link through Form B → archive in the Sheet → sync → link gone
- [x] Sync job summary lists rejected rows with reasons; a broken CSV URL does not wipe the catalog

Track B continues: **B3** — recruit and onboard moderators. **B4** — collect seed drives (target: at least one resource for the top 30 modules) and submit them through the form.

## Phase 7 — PWA and offline

**Goal:** installable app that keeps working without a network.

Tasks:

- `app/manifest.ts` with base-path aware URLs; Apple web app metadata; theme colors.
- `src/sw.ts` (Serwist): precache list, runtime caching (pages, RSC `.txt`, data), navigation fallback ([07-pwa-offline.md](07-pwa-offline.md)).
- `scripts/build-sw.ts` (esbuild + `@serwist/build` inject manifest over `out/`); verify the real RSC payload file names in `out/`.
- Registration (production only), `UpdateToast`, `OfflinePill`, optional `experimental.useOffline`.
- `/[locale]/offline/` + `OfflineRenderer` reusing the page components with catalog data.
- My-track warm-up message to the service worker.
- Install UX: Chromium prompt card/banner, iOS sheet, dismissal memory, `navigator.storage.persist()`.
- Playwright offline suite ([07-pwa-offline.md](07-pwa-offline.md) §8).

Exit checklist:

- [x] Manifest valid and service worker registered (install on real devices is checked in Phase 8)
- [x] In airplane mode after one visit: home, search, favorites, any module page (visited or not) all work
- [ ] New deploy → update toast → reload → new version; no broken open tabs
- [x] Precache ≤ 1.5 MB transferred (≈ 0.65 MB gzip after Phase 8 trim)

## Phase 8 — Hardening and launch

**Goal:** production quality, real content, public launch.

Tasks:

- Accessibility pass: keyboard-only, VoiceOver, TalkBack, 200 % zoom, forced colors; fix findings.
- Lighthouse CI with budgets ([12-quality.md](12-quality.md) §2) on `main`; performance fixes.
- CSP meta tag, external link audit, dependency audit, error boundaries with the "report on GitHub" link.
- Cross-device QA matrix: low-end Android (Chrome), iPhone (Safari), desktop Chrome/Firefox/Safari, both themes and locales.
- Content: confirm all `unknown` modules (B1 closed); seed content live (B4); remove the fixtures flag from production builds.
- Optional (P2, if time allows): weekly `link-check.yml`, share button, JSON-LD breadcrumbs.
- Release checklist ([11-deployment.md](11-deployment.md) §7). Tag `v1.0.0`. Announce to students (class groups, clubs).

Exit checklist:

- [ ] Every item of the release checklist checked (code items done; human items listed in [11-deployment.md](11-deployment.md) §7)
- [x] Lighthouse mobile ≥ 95 in all four categories (live, fixture-free build; re-check once real content lands)
- [ ] At least 30 modules have resources; moderation SLA (≤ 48 h) agreed with moderators

---

## Track B — non-code work (runs in parallel)

| Step | When to start | Owner | Output |
|---|---|---|---|
| B1 Confirm module names | during phase 1 | maintainer + class reps | answers → YAML PRs |
| B2 Google account, Form A, Form B, Sheet | after phase 1 deploy (needs `/data/modules.csv` online) | maintainer | form URLs + entry IDs + published CSV URL |
| B3 Moderators | during phase 6 | maintainer | 2–4 editors on the Sheet, guide read |
| B4 Seed drives | after B2 | maintainer + moderators | ≥ 30 modules covered before launch |

## Definition of done (every phase)

- CI green (lint, typecheck, unit, validate, build, e2e).
- Deployed to GitHub Pages and checked on the live URL.
- Docs updated when behavior differs from the plan.
- One Conventional Commit per logical change; one PR per phase (or per task for large phases).
