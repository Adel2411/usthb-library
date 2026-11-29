# USTHB Library — Technical documentation

Start with the product view in [`../PRD.md`](../PRD.md). These documents go deeper, one concern each.

| # | Document | Read it when you… |
|---|---|---|
| 01 | [Research](01-research.md) | want to know how USTHB's CS faculty is organized and where the product ideas come from |
| 02 | [Academic taxonomy](02-academic-taxonomy.md) | need the full list of programs, tracks, years, semesters and modules |
| 03 | [Architecture](03-architecture.md) | work on the build, routing, rendering or folder structure |
| 04 | [Data model](04-data-model.md) | edit content files, schemas, IDs or validation |
| 05 | [Contribution pipeline](05-contribution-pipeline.md) | set up or run the Google Form → Sheet → GitHub Action flow |
| 06 | [Search](06-search.md) | work on the search index, ranking or ⌘K palette |
| 07 | [PWA and offline](07-pwa-offline.md) | work on the manifest, service worker, caching or install flow |
| 08 | [Design system](08-design-system.md) | build UI: tokens, layout, components, accessibility |
| 09 | [UX flows and pages](09-ux-flows.md) | build a page or change navigation |
| 10 | [Internationalization](10-i18n.md) | add or change UI strings, or add a locale |
| 11 | [Deployment](11-deployment.md) | deploy, configure GitHub Pages, base path or a custom domain |
| 12 | [Quality](12-quality.md) | write tests, check performance budgets, accessibility, SEO, privacy |
| 13 | [Expansion](13-expansion.md) | add a new faculty |
| 14 | [Implementation phases](14-phases.md) | plan or pick up implementation work |
| 15 | [UX research](15-ux-research.md) | change layout, navigation or copy (decisions and their evidence) |
| 16 | [Market study](16-market-study.md) | plan launch, messaging or outreach |
| 17 | [Google Forms setup](17-google-forms-setup.md) | create the forms and the moderation Sheet |

## Fixed rules (apply to every document)

1. No authentication of any kind.
2. No backend: no server runtime, API, Server Actions, database or serverless functions.
3. Every resource is a Google Drive link.
4. Resources are submitted only through the Google Form.
5. Everything must work with Next.js `output: "export"` and be hostable for free.

## Stack at a glance

Next.js 16.4 (App Router, static export) · React 19.3 · TypeScript · Tailwind CSS 4.3 · Zod 4 · MiniSearch 7 · Serwist 9 · pnpm · GitHub Actions · GitHub Pages.

Next.js ships its own up-to-date docs in `node_modules/next/dist/docs/`. Read them before you use a Next.js API. See [`../AGENTS.md`](../AGENTS.md).
