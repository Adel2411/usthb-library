# 11 — Deployment

Target: **GitHub Pages**, deployed by GitHub Actions from `main`. Cost: zero.

## 1. Ownership

| Piece | Owner | Where |
|---|---|---|
| Repository | GitHub organization **MicroClub-USTHB** | `git@github.com:MicroClub-USTHB/usthb-library.git` |
| Hosting | GitHub Pages of that repository | <https://library.microclub.info> |
| Domain | `microclub.info` (club DNS) | `library` CNAME to `microclub-usthb.github.io` |
| Forms and moderation Sheet | Club Google account | IDs in `src/config/forms.ts`, CSV in `RESOURCES_CSV_URL` |

The project was created by Adel HB and transferred to the organization in November 2026 so club members can maintain and moderate it over the years. Old `Adel2411/usthb-library` URLs redirect to the organization. Keep the credits (LICENSE, About page) as they are.

### Handing over to new maintainers

- **Repository:** org owners add members with the **Maintain** role (moderation of issues and PRs) or **Admin** (settings). Keep at least two org owners so access is never lost.
- **Forms and Sheet:** share with new moderators as editors, or transfer ownership to another club Google account. Never use *Make a copy*: a copy gets new form IDs and a new CSV URL, which breaks submissions and the sync.
- **Domain:** whoever holds the `microclub.info` registrar and DNS account must keep it renewed. If the domain expires, the site goes offline.

## 2. Setup (already done; check these after any transfer)

1. **Organization** → *Settings → Actions → General*: Actions allowed, including actions created by GitHub.
2. **Organization** → *Settings → Pages*: `microclub.info` is a **verified domain**. DNS keeps the `TXT` record `_github-pages-challenge-microclub-usthb.microclub.info`. Do not delete it: it stops anyone outside the organization from claiming `library.microclub.info` on GitHub Pages (domain takeover).
3. **Repository** → *Settings → Pages*: Source **GitHub Actions**, custom domain `library.microclub.info`, **Enforce HTTPS** on.
4. **Repository** → *Settings → Secrets and variables → Actions → Variables*: `RESOURCES_CSV_URL`, the published CSV URL of the Sheet's `Published` tab ([05-contribution-pipeline.md](05-contribution-pipeline.md)).
5. Workflow permissions can stay on the organization default (read). Each workflow declares what it needs (`sync-resources.yml` asks for `contents: write`).
6. Protect `main` if needed: require CI to pass and allow the GitHub Actions bot to push, or the sync job cannot commit.

Quick check from a terminal:

```bash
gh api repos/MicroClub-USTHB/usthb-library/pages -q '{cname,https_enforced,protected_domain_state}'
```

Expect `library.microclub.info`, `true` and `"verified"`.

### URLs and base path

| Setup | Site URL | `NEXT_PUBLIC_BASE_PATH` |
|---|---|---|
| Custom domain (current) | `https://library.microclub.info/` | empty |
| Without custom domain | `https://microclub-usthb.github.io/usthb-library/` | `/usthb-library` |

- In CI the value comes from `actions/configure-pages` (`steps.pages.outputs.base_path`). It follows the Pages settings automatically; no `CNAME` file is needed with Actions deployments.
- Locally: `pnpm dev` runs without a base path. `NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build && pnpm preview` reproduces the base-path setup.

### Moving the custom domain

1. **DNS:** `CNAME` record `library` to `microclub-usthb.github.io` (no `https://`, no path), and no other record on `library`.
2. **Pages:** set the custom domain, or `gh api -X PUT repos/MicroClub-USTHB/usthb-library/pages -f cname=library.microclub.info`. Wait for the DNS check, then enforce HTTPS (the certificate can take up to an hour).
3. **Redeploy:** Actions → Deploy → Run workflow.
4. Update the Sheet's `Modules` tab to `=IMPORTDATA("https://<domain>/data/modules.csv")`. An installed app must be reinstalled after a domain change (different origin).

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
- [x] B2 — Sheet tabs, formulas, validation and published CSV configured; `RESOURCES_CSV_URL` set; manual sync run succeeded
- [ ] B3 — moderators invited, 48 h SLA agreed; add their names to the About page
- [ ] B4 — seed content: at least 1 resource for the top 30 modules
- [ ] Install on real devices: Android Chrome, iPhone Safari, desktop Chrome
- [ ] Update toast after a real deploy (open the app, deploy, return)
- [ ] Screen readers: VoiceOver (iOS) and TalkBack (Android) on home → module → open
- [ ] Tag `v1.0.0` and announce to students
