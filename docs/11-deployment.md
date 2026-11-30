# 11 — Deployment

Target: **GitHub Pages**, deployed by GitHub Actions from `main`. Cost: zero.

## 1. One-time setup

1. Repository → *Settings → Pages → Build and deployment → Source: **GitHub Actions***.
2. Repository → *Settings → Secrets and variables → Actions → Variables*:
   - `RESOURCES_CSV_URL` — the published CSV URL of the Sheet's `Published` tab ([05-contribution-pipeline.md](05-contribution-pipeline.md)).
3. Repository → *Settings → Actions → General → Workflow permissions*: read and write (the sync job commits the generated JSON).
4. Protect `main`: require the CI workflow to pass; allow the GitHub Actions bot to push (or let the sync job open a PR instead, if branch protection forbids direct pushes).

## 2. URLs and base path

| Setup | Site URL | `NEXT_PUBLIC_BASE_PATH` |
|---|---|---|
| Default | `https://microclub-usthb.github.io/usthb-library/` | `/usthb-library` |
| Custom domain (e.g. `library.example.dz`) | `https://library.example.dz/` | empty |

- In CI the value comes from `actions/configure-pages` (`steps.pages.outputs.base_path`). It switches automatically when a custom domain is configured.
- Locally: `pnpm dev` runs without a base path. `NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build && pnpm preview` reproduces production.
- Custom domain: add it in *Settings → Pages*, add `public/CNAME` with the domain, and configure DNS (`CNAME` → `microclub-usthb.github.io`). Enforce HTTPS.

### Custom domain: `library.microclub.info`

Recommended subdomain, next to Edtly (`edtly.microclub.info`), so both Micro Club tools share one home.

1. **DNS** (where `microclub.info` is managed): add a `CNAME` record, name `library`, value `microclub-usthb.github.io` (no `https://`, no path). Remove any other `A`/`AAAA`/`CNAME` record on `library`.
2. **Verify the domain on GitHub** (prevents domain takeover): GitHub → MicroClub-USTHB organization → Settings → Pages → Add a domain → `microclub.info`, then add the `TXT` record GitHub shows (`_github-pages-challenge-MicroClub-USTHB`).
3. **Point Pages at it:** repository → Settings → Pages → Custom domain → `library.microclub.info` → Save. Wait for the DNS check, then tick **Enforce HTTPS** (certificate can take up to an hour). Same thing from the CLI: `gh api -X PUT repos/MicroClub-USTHB/usthb-library/pages -f cname=library.microclub.info`.
4. **Redeploy:** Actions → Deploy → Run workflow. `actions/configure-pages` now returns an empty base path and `https://library.microclub.info` as the site URL, so links, sitemap, manifest and the service worker follow without code changes. No `CNAME` file is needed with Actions deployments.
5. **After the switch:** update the Sheet's `Modules` tab to `=IMPORTDATA("https://library.microclub.info/data/modules.csv")`. The `microclub-usthb.github.io/usthb-library/` address redirects to the new domain automatically. An app installed from the old address must be reinstalled (different origin), so switch before launch.

## 3. Workflows

### `ci.yml` — every PR and push

```yaml
name: CI
on: { pull_request: {}, push: { branches: [main] } }
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with: { node-version: 26, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm validate        # content schemas + integrity
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test            # unit tests incl. search golden queries
      - run: pnpm build
        env: { NEXT_PUBLIC_BASE_PATH: /usthb-library }
      - run: pnpm exec playwright install --with-deps chromium && pnpm e2e
```

### `deploy.yml` — on push to `main`, manual, or called by the sync workflow

```yaml
name: Deploy
on:
  push: { branches: [main] }
  workflow_dispatch: {}
  workflow_call: {}
permissions: { contents: read, pages: write, id-token: write }
concurrency: { group: pages, cancel-in-progress: false }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with: { node-version: 26, cache: pnpm }
      - id: pages
        uses: actions/configure-pages@v5
      - run: pnpm install --frozen-lockfile
      - run: pnpm validate
      - run: pnpm build
        env:
          NEXT_PUBLIC_BASE_PATH: ${{ steps.pages.outputs.base_path }}
          NEXT_PUBLIC_SITE_URL: ${{ steps.pages.outputs.base_url }}
      - uses: actions/upload-pages-artifact@v4
        with: { path: out }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: "${{ steps.deployment.outputs.page_url }}" }
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Pin the action versions to the latest majors at implementation time.

### `sync-resources.yml` and `link-check.yml`

See [05-contribution-pipeline.md](05-contribution-pipeline.md). The link checker (P2) runs weekly and opens or updates a single "Link health report" issue. It never edits data.

## 4. GitHub Pages specifics

- `trailingSlash: true` → `out/fr/index.html`. Pages serves `/fr/` correctly.
- `public/.nojekyll` is included so folders starting with `_` (`_next`) are never filtered. Deploying through Actions does not run Jekyll, but the file is a cheap safety net.
- `out/404.html` (from the not-found page) is served for unknown paths. It offers search and a link home, in both languages.
- No custom headers are possible. Consequences:
  - CSP is set with a `<meta http-equiv="Content-Security-Policy">` tag (see [12-quality.md](12-quality.md)).
  - Cache control is fixed by GitHub (`max-age=600`). The service worker provides long-term caching.
- Limits: 1 GB published site, soft 100 GB/month bandwidth, 10 builds/hour. The site is a few MB; with service-worker caching, repeat visits cost almost nothing.

## 5. Fallback hosting

The same `out/` folder deploys unchanged to **Cloudflare Pages** (build `pnpm build`, output `out`, env `NEXT_PUBLIC_BASE_PATH=` empty) or Netlify, if GitHub Pages limits or regional access ever become a problem. Nothing in the code is host-specific.

## 6. Environment variables

| Name | Where | Example | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | build | `/usthb-library` | base path for Pages |
| `NEXT_PUBLIC_SITE_URL` | build | `https://library.microclub.info` | canonical URLs, sitemap, OG |
| `RESOURCES_CSV_URL` | sync job | `https://docs.google.com/.../pub?...&output=csv` | moderated resources |

Everything else (form URLs and entry IDs, official links) is public configuration in `src/config/site.ts`, versioned with the code. There are no secrets in this project.

## 7. Release checklist (MVP launch)

Status on 2026-11-28 — code complete; remaining items are human tasks.

Done (verified):

- [x] Lighthouse mobile on the live site: 99–100 performance, 100 accessibility, 100 best practices, 100 SEO (home, track-year, module, contribute; favorites is intentionally `noindex`)
- [x] Offline: e2e passes (precached shell + offline renderer + offline search)
- [x] Full e2e on Chromium (desktop, Android) and WebKit (iPhone, Safari): `PW_ALL_BROWSERS=1 pnpm e2e`
- [x] axe (WCAG 2.2 AA) clean on every page type, both themes
- [x] CSP meta tag, no violations; `pnpm audit --prod`: no known vulnerabilities
- [x] Error boundary with opt-in GitHub issue link
- [x] About page: disclaimer, takedown via GitHub issue (moderators' names to add once known)
- [x] Precache ≈ 46 files, ≈ 0.65 MB transferred (gzip), ≈ 2 MB on disk

Waiting on you (track B and manual checks):

- [ ] B1 — confirm the 325 `inferred`/`unknown` modules (list: [02-academic-taxonomy.md](02-academic-taxonomy.md) §7)
- [x] B2 — Forms A and B created on the project Google account (short answers only), IDs in `src/config/forms.ts`
- [ ] B2 — Sheet tabs, formulas, validation and published CSV configured; `RESOURCES_CSV_URL` set; manual sync run succeeded
- [ ] B3 — moderators invited, 48 h SLA agreed; add their names to the About page
- [ ] B4 — seed content: at least 1 resource for the top 30 modules
- [ ] Install on real devices: Android Chrome, iPhone Safari, desktop Chrome
- [ ] Update toast after a real deploy (open the app, deploy, return)
- [ ] Screen readers: VoiceOver (iOS) and TalkBack (Android) on home → module → open
- [ ] Tag `v1.0.0` and announce to students
