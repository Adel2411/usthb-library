# USTHB Library — Product Requirements Document

| | |
|---|---|
| **Status** | Draft v1 — awaiting validation |
| **Date** | 2026-11-28 |
| **Owner** | MicroClub USTHB (created by Adel HB) |
| **MVP scope** | Faculty of Computer Science (Faculté d'Informatique), USTHB |
| **Repository** | `git@github.com:MicroClub-USTHB/usthb-library.git` |
| **Deep-dive docs** | [`docs/`](docs/README.md) |

---

## 1. Summary

USTHB Library is a free, installable, offline-capable web catalog of study resources for USTHB students. Every resource is a **Google Drive link** (folder or file) described by metadata: which faculty, program, specialty, year, semester and module it belongs to, which academic year it comes from, and what it contains (lectures, tutorials, labs, exams, solutions…).

It is built around USTHB's LMD and engineering structure. The MVP covers the Faculty of Computer Science. The data model and URLs are designed so other faculties can be added later without migrations.

The product has three hard rules:

1. **No accounts.** Nobody logs in, ever.
2. **No backend.** No server, no database, no API. The site is static files on a free CDN.
3. **Resources are Google Drive links, submitted only through a form.**

## 2. Problem

- Course material at USTHB is scattered across private Drive folders, Facebook groups, Telegram channels and WhatsApp chats. Every new cohort rebuilds the same collection.
- Good drives exist, but students only find them through word of mouth. Links die when the owner graduates or changes permissions.
- Official faculty pages list programs and timetables, but not study material.
- Existing aggregators are generic, ad-heavy, outdated, or organized around the old MI curriculum, not the current tracks (ACAD, ISIL, SIGL, engineering, 8 masters).

## 3. Vision and principles

> **You enter, you find, you open.** Three interactions or fewer from landing to an open Drive folder.

| Principle | What it means in practice |
|---|---|
| Search first | A large search field is the first thing on every home screen. It understands module codes (`THL`, `ALGO2`, `SYS.EXP1`), full names, accents or no accents, French or English. |
| Browse second | For students who do not know the module name: Program → Specialty → Year → Semester → Module, with no dead ends. |
| Zero friction | No login, no cookie banner, no pop-ups, no ads. One tap opens Drive. |
| Remember the student | The app remembers "my track" (for example *L2 ACAD*) on the device and opens on that student's modules next time. |
| Works on bad networks | Installable PWA. The whole catalog is browsable offline. Opening a Drive link still needs a connection. |
| Community-maintained | Students add resources through a Google Form. Moderators approve them in a Google Sheet. Automation publishes them. |
| Honest data | Each resource shows its academic year and content types, so students can judge freshness. Broken links are reported in one tap. |

## 4. Users

| Persona | Need | Key flows |
|---|---|---|
| **Yasmine, L1 Informatique** | Past exams for *Algorithmique 1* before the midterm, on a phone with weak 4G. | Search `algo` → module → filter "Examens" → open Drive. |
| **Karim, L3 ISIL** | All resources for his semester in one place, every day. | First visit: set "my track" = L3 ISIL. After that: home shows S5 modules directly. |
| **Lina, M1 SII** | A specific module she only knows by code (`META.H`). | ⌘K / search `meta` → *Métaheuristiques*. |
| **Contributor (alumnus)** | Share a drive he built, get credit, no account. | Module page → "Add a resource" → prefilled Google Form → submit. |
| **Moderator (club member)** | Approve submissions fast, no code. | Google Sheet → tick "approved", pick module ID from dropdown → site updates automatically. |
| **Maintainer** | Keep curriculum data correct each year, ship safely. | Edit YAML taxonomy in the repo via PR; CI validates; GitHub Pages deploys. |

## 5. Goals and non-goals

### Goals (MVP)

- G1. Cover every current program of the Faculty of Computer Science (section 7).
- G2. Time from landing to an open Drive link: **≤ 3 interactions** and **≤ 10 seconds** for a returning student.
- G3. Fully usable offline after the first visit (catalog, search, favorites, my track).
- G4. Contributions without accounts, moderation without code, publishing without a server.
- G5. Free to host forever; deployable by anyone with a fork.
- G6. French and English UI at launch.
- G7. Lighthouse ≥ 95 for Performance, Accessibility, Best Practices and SEO on mobile; installable PWA.

### Non-goals (MVP)

- Hosting files. Files stay on Google Drive.
- Accounts, profiles, comments, ratings, upvotes.
- Other faculties (planned; the data model and URLs must support them).
- Push notifications, chat, forums.
- Copying Drive content, mirroring, or previewing file contents inside the app.
- A custom admin panel. The Google Sheet is the admin panel.

## 6. Scope: features

Priority: **P0** = MVP blocker, **P1** = MVP, **P2** = after MVP.

### 6.1 Discovery

| ID | Feature | Priority |
|---|---|---|
| F1 | **Global search** on the home page and in the top bar. Matches module codes, names (FR/EN), aliases, specialty names, resource titles. Accent-insensitive, prefix and typo tolerant. Fully client-side and offline. | P0 |
| F2 | **⌘K / Ctrl+K command palette** from any page, with keyboard navigation. On phones, the search icon opens the same palette full-screen. | P1 |
| F3 | **Browse by program**: Licence / Master / Ingénieur → specialty → year → semester → module grid. | P0 |
| F4 | **Track page**: one page per specialty and year (for example *L2 ACAD*), modules grouped by semester, each with its resource count. | P0 |
| F5 | **Module page**: header (code, full name, semester, specialties that share it) and a resource list, newest academic year first. | P0 |
| F6 | **Collection drives**: "whole year" or "whole specialty" drives shown on track pages above the module grid. | P0 |
| F7 | **Filters on the module page**: content type (Cours, TD, TP, Examens, Corrigés, Résumés, Projets, Livres) and academic year. Client-side. | P1 |

### 6.2 Personalization (device-only, no account)

| ID | Feature | Priority |
|---|---|---|
| F8 | **My track**: first-visit picker (Program → Specialty → Year). Stored in `localStorage`. The home page then shows "Your modules — L2 ACAD · S3" first. Changeable anytime. | P1 |
| F9 | **Favorites**: star modules and resources; a Favorites page; works offline. | P1 |
| F10 | **Recently opened**: the last 10 resources opened, shown on home. | P1 |
| F11 | **Theme**: dark by default; a Light mode toggle in the top-bar display sheet and in Settings; choice remembered. | P0 |
| F12 | **Language**: English by default; a French switch in the top-bar display sheet and in Settings; choice remembered. | P0 |

### 6.3 Contribution and quality

| ID | Feature | Priority |
|---|---|---|
| F13 | **Add a resource**: a Google Form. Opened from a module page, it is prefilled with the module ID; from elsewhere, the contributor picks the module. | P0 |
| F14 | **Moderation in Google Sheets**: approve or reject, correct the module mapping from a dropdown fed by the site's own module list. | P0 |
| F15 | **Automatic publishing**: a scheduled GitHub Action pulls approved rows, validates them, commits a JSON snapshot, and the site redeploys. | P0 |
| F16 | **Report a broken link**: a button on every resource opens a second, prefilled Google Form. | P1 |
| F17 | **Link health check**: a weekly job flags Drive links that look dead in a GitHub issue for moderators. It never deletes anything automatically. | P2 |
| F18 | **Contributor credit**: optional name or club shown on the resource. | P1 |

### 6.4 App and platform

| ID | Feature | Priority |
|---|---|---|
| F19 | **Installable PWA**: manifest, icons, splash, custom install prompt (Android/desktop) and an "Add to Home Screen" hint (iOS). | P0 |
| F20 | **Offline mode**: app shell, catalog, search index, my track, favorites; an offline indicator; an offline page that can still render any module from the cached catalog. | P0 |
| F21 | **Update flow**: "New version available — reload" toast when a new service worker is waiting. | P1 |
| F22 | **About / How it works / Contribute** pages, plus the official faculty links (timetables, exam schedules, ENT). | P1 |
| F23 | **Share**: copy link to any module or track. | P2 |

## 7. Academic scope (MVP taxonomy)

Researched from the official faculty site [finfo.usthb.dz](https://finfo.usthb.dz) (programs, 2026-2027 and 2025-2026 timetables, official curricula). Full detail, module lists and sources: [docs/02-academic-taxonomy.md](docs/02-academic-taxonomy.md).

**Faculty of Computer Science** — two departments: *Systèmes Informatiques (DSINF)* and *Intelligence Artificielle et Sciences des Données (DIASD)*.

| Cycle | Tracks | Years / semesters |
|---|---|---|
| **Licence (LMD)** | L1 Informatique (common year), then **ACAD** (Informatique académique) or **ISIL** (Ingénierie des Systèmes d'Information et des Logiciels); **SIGL** (distance learning, own L1–L3); **GTR** (legacy, archived) | L1–L3 · S1–S6 · PFE in S6 |
| **Ingénieur** | Informatique common core (ING1–ING2), then **Software Engineering** or **Security** (ING3–ING5); **Intelligence Artificielle** (ING1–ING5) | ING1–ING5 · S1–S10 · PFE in S10 |
| **Master** | **IL**, **RSD**, **SII**, **SSI**, **HPC**, **BIOINFO**, **IV**, **BIGDATA** (MIND archived) | M1–M2 · S1–S4 · thesis in S4 |

The taxonomy (programs, tracks, years, semesters, modules) lives in YAML files in the repository. Maintainers update it once a year when the faculty publishes new curricula.

## 8. Information architecture

```
/                                   → redirects to /fr/ or /en/ (saved choice or browser language)
/{locale}/                          Home: search hero · my track · recents · browse programs
/{locale}/{faculty}/                Faculty: programs and tracks           e.g. /fr/informatique/
/{locale}/{faculty}/{track}/        Track: years overview                  e.g. /fr/informatique/licence-acad/
/{locale}/{faculty}/{track}/{year}/ Track-year: collections + modules by semester   …/licence-acad/l2/
/{locale}/{faculty}/m/{module}/     Module: resources                      e.g. /fr/informatique/m/thl/
/{locale}/favorites/                Favorites (client-side)
/{locale}/contribute/               How to add a resource / report a link
/{locale}/about/                    About, credits, official links
/{locale}/offline/                  Offline fallback (renders from cached catalog)
```

The faculty segment exists from day one, so adding *Mathématiques* later is `/fr/mathematiques/…` with no URL changes. Details: [docs/09-ux-flows.md](docs/09-ux-flows.md).

## 9. Content model (summary)

Two kinds of data:

1. **Taxonomy** (maintainer-owned, YAML in the repository, reviewed by PR): `Faculty → Program → Track → Year → Semester → Module`. A module can be shared by several tracks (for example the L1 modules are shared by ACAD and ISIL).
2. **Resources** (community-owned; the source of truth is the Google Sheet; a JSON snapshot is generated in the repository):

```ts
type Resource = {
  id: string;                 // stable: "res_" + short hash of the normalized Drive ID
  faculty: "informatique";
  target:
    | { kind: "module"; moduleId: string }                                   // e.g. "thl"
    | { kind: "collection"; trackId: string; year?: string; semester?: string }; // whole-year drive
  title: string;
  url: string;                // canonical Google Drive URL
  driveId: string;            // extracted Drive folder/file ID, used for dedup
  driveType: "folder" | "file";
  academicYear?: string;      // "2024-2025"
  types: ResourceType[];      // "cours" | "td" | "tp" | "examens" | "corriges" | "beskri" | "resumes" | "projets" | "livres" | "autre"
  languages?: ("fr" | "en")[];
  contributor?: string;       // optional credit
  description?: string;
  addedAt: string;            // ISO date of approval
  status: "active" | "reported" | "archived";
};
```

Everything is validated with Zod at sync time **and** at build time; an invalid file fails CI. Full schemas: [docs/04-data-model.md](docs/04-data-model.md).

## 10. Contribution pipeline (no backend)

```
Student ──▶ Google Form ──▶ Google Sheet "Responses"
                                 │ moderator: status = approved, module_id from dropdown
                                 ▼
                     Sheet tab "Published" (QUERY of approved rows, safe columns only)
                                 │ File → Share → Publish to web (CSV)
                                 ▼
       GitHub Action (every 6 h + manual) ── fetch CSV → validate (Zod) → normalize Drive URL
                                 │          → dedupe → write content/resources/informatique.json
                                 ▼
                    commit to main (only if changed) ──▶ build ──▶ GitHub Pages
```

- No Google API keys and no OAuth: the Action reads a public CSV URL that contains only approved rows and public columns.
- The form does not collect email addresses or any personal data beyond an optional credit name.
- The module dropdown in the Sheet is fed by `IMPORTDATA()` of the site's own `/data/modules.csv`, so moderators can only pick valid module IDs.

Details, form fields, Sheet formulas and the Action: [docs/05-contribution-pipeline.md](docs/05-contribution-pipeline.md).

## 11. Technical approach (summary)

| Concern | Decision |
|---|---|
| Framework | **Next.js 16.4** (App Router, React 19.3, TypeScript, React Compiler), `output: "export"` |
| Styling | **Tailwind CSS 4.3** with design tokens in `@theme`; dark-first |
| Data | YAML taxonomy and JSON resources in `content/`, validated with **Zod 4**, compiled at build into static pages and a hashed `catalog.json` |
| Search | **MiniSearch 7** index built at build time, loaded lazily, runs in the browser, works offline |
| PWA | `app/manifest.ts` + **Serwist 9** service worker (`@serwist/cli`, inject-manifest over `out/`) |
| i18n | `[locale]` segment (`fr`, `en`) with `generateStaticParams`, plain dictionary files, no runtime library |
| Hosting | **GitHub Pages** via GitHub Actions; `basePath` from `NEXT_PUBLIC_BASE_PATH` (`/usthb-library`, or empty for a custom domain) |
| Package manager | **pnpm** |
| Quality | ESLint, `tsc`, Vitest (schemas, sync, search), Playwright (e2e and offline), Lighthouse CI budgets |

Architecture deep dive: [docs/03-architecture.md](docs/03-architecture.md).

## 12. Design direction (summary)

**Halo** (approved proposal: [docs/design/halo-redesign.html](docs/design/halo-redesign.html)): a calm navy night, one glow of USTHB blue, frosted glass only where it guides the eye.

- Logo: the **U lettermark** (Edtly's E turned a quarter turn, with a USTHB-blue pill as the book), set as the U of **[U]STHB Library**. Brand object: **Glow**, the U in frosted glass, once per hero. Files in `public/brand/`.
- Dark navy canvas by default (`#05080F`), **USTHB Blue `#00A1E3`** for brand and glow, Action blue `#0070C0` for buttons; light theme available.
- Desktop (≥ 1024 px): glass sidebar with logo, primary links, "Your track", programs and a "Share a drive" card; hero with the Glow object. Phones: glass top bar and a floating glass tab bar (Home, Browse, Saved, Share).
- Module tiles: a large DM Mono module code over a soft blue corner glow, with the name, semester and drive count.
- Host Grotesk for headings, DM Sans for text, DM Mono for codes and data.
- WCAG 2.2 AA contrast, full keyboard support, visible focus, reduced-motion support.

Full design system: [docs/08-design-system.md](docs/08-design-system.md).

## 13. Constraints and rules

- **C1. No auth.** No login, sessions or user identifiers. All personalization stays in `localStorage` on the device.
- **C2. No backend.** No server runtime, API routes, Server Actions, database or serverless functions. Allowed external dependencies: Google Forms, Google Sheets (as a moderation UI), Google Drive (as resource hosting), GitHub Actions (CI/CD) and GitHub Pages (hosting).
- **C3. Drive-only resources.** The validator accepts only `drive.google.com` and `docs.google.com` URLs. Everything else is rejected.
- **C4. Form-only submissions.** No direct PRs for resources. Taxonomy changes go through PRs by maintainers.
- **C5. Static export compatible.** Only Next.js features supported by `output: "export"`.
- **C6. Free to run.** No paid service anywhere in the stack.
- **C7. Privacy.** No analytics, tracking cookies or third-party scripts in the MVP. Therefore no consent banner.

## 14. Success metrics

Without analytics, metrics come from the pipeline and public signals:

| Metric | Target, end of first semester after launch |
|---|---|
| Modules with at least 1 resource | ≥ 70 % of current modules |
| Approved resources | ≥ 500 |
| Median moderation delay (submission → published) | ≤ 48 h |
| Open broken-link reports older than 7 days | 0 |
| Lighthouse (mobile) | ≥ 95 in all four categories |
| Page weight (home, first load, gzip) | ≤ 150 KB JS, ≤ 300 KB total |

An optional privacy-friendly, cookie-less counter (GoatCounter, for example) can be evaluated after the MVP. It is out of MVP scope.

## 15. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Dead or private Drive links | Bad trust | Report button, weekly health check, academic year shown, "reported" status hides a link after confirmation |
| Spam or malicious links in the form | Bad trust, safety | Human approval before publishing; Drive-only URL validation; Google Forms rate limits; optional form response validation |
| Copyrighted material (published books) | Takedown requests | Contribution guidelines; "Livres" type reviewed carefully; takedown contact on the About page; removal is a single Sheet edit |
| Curriculum changes every year | Stale taxonomy | Taxonomy in versioned YAML; modules can be marked `archived`; old resources stay attached to archived modules |
| Unclear module abbreviations in timetables | Wrong labels | Every module has `confidence: confirmed | inferred | unknown`; confirmation by class representatives before launch (see taxonomy doc) |
| Published CSV URL abused | Data exposure | It contains only approved, public columns. No emails are collected. |
| GitHub Pages limits (1 GB site, soft 100 GB/month bandwidth) | Outage at exam peaks | The site is a few MB; service-worker caching cuts repeat traffic; Cloudflare Pages is a drop-in fallback for the same `out/` folder |
| iOS PWA limits (storage eviction, no install prompt) | Weaker offline on iOS | iOS install hint; catalog is small and re-fetched quickly; graceful online fallback |
| Single maintainer | Project stalls | Moderation in a shared Sheet (several moderators), docs for every process, fork-friendly setup |

## 16. Open questions

1. Who are the moderators (a club, class representatives, the maintainer)? Is a shared Google account for the Form and Sheet needed?
2. Will a custom domain be used (for example `library.<club>.dz`)? This removes the `/usthb-library` base path.
3. Do we want a faculty endorsement banner in the sidebar card (today it asks for contributions)?
4. Confirmation of the uncertain module abbreviations listed in the taxonomy doc (section "To confirm").

## 17. Delivery

PRD approved on 2026-11-28. The phase plan (scaffold → production MVP on GitHub Pages) is in [docs/14-phases.md](docs/14-phases.md).

## 18. Appendix: references

- USTHB Faculty of Computer Science — <https://finfo.usthb.dz/>
- Next.js docs (bundled in `node_modules/next/dist/docs/`): static exports, PWA, i18n, offline support
- Serwist — <https://serwist.pages.dev/>
- MiniSearch — <https://lucaong.github.io/minisearch/>
