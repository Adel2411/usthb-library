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
| Default | `https://adel2411.github.io/usthb-library/` | `/usthb-library` |
| Custom domain (e.g. `library.example.dz`) | `https://library.example.dz/` | empty |

- In CI the value comes from `actions/configure-pages` (`steps.pages.outputs.base_path`). It switches automatically when a custom domain is configured.
- Locally: `pnpm dev` runs without a base path. `NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build && pnpm preview` reproduces production.
- Custom domain: add it in *Settings → Pages*, add `public/CNAME` with the domain, and configure DNS (`CNAME` → `adel2411.github.io`). Enforce HTTPS.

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
| `NEXT_PUBLIC_SITE_URL` | build | `https://adel2411.github.io/usthb-library` | canonical URLs, sitemap, OG |
| `RESOURCES_CSV_URL` | sync job | `https://docs.google.com/.../pub?...&output=csv` | moderated resources |

Everything else (form URLs and entry IDs, official links) is public configuration in `src/config/site.ts`, versioned with the code. There are no secrets in this project.

## 7. Release checklist (MVP launch)

- [ ] All `unknown` modules confirmed or labelled
- [ ] Forms A and B created on the project Google account, field IDs in `site.ts`
- [ ] Sheet tabs, formulas, validation and published CSV configured; moderators invited
- [ ] `RESOURCES_CSV_URL` set; manual sync run succeeded
- [ ] Lighthouse mobile ≥ 95 in all four categories on home, track-year and module pages
- [ ] Offline e2e passes on the production URL
- [ ] Install tested on Android Chrome, iOS Safari, desktop Chrome
- [ ] About page: disclaimer, takedown contact, moderators
- [ ] Seed content: at least 1 resource for the top 30 modules
