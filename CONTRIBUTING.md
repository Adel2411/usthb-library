# Contributing to USTHB Library

Thanks for helping students find their courses. There are two ways to contribute.

## 1. Share a resource (no code)

Resources are **only** added through the form on [library.microclub.info/en/contribute](https://library.microclub.info/en/contribute/). Pull requests that edit `content/resources/` are closed: that file is generated from the moderated Google Sheet.

Before sharing, set your Google Drive link to "Anyone with the link, Viewer".

## 2. Improve the code or the curriculum

1. Open an issue first for anything bigger than a typo, so we agree on the approach.
2. Fork, create a branch from `main`, and keep each pull request focused on one change.
3. Run the checks before pushing:

   ```bash
   pnpm install
   pnpm validate && pnpm lint && pnpm typecheck && pnpm test && pnpm build
   pnpm e2e   # after: USE_FIXTURES=1 NEXT_PUBLIC_BASE_PATH=/usthb-library pnpm build
   ```

4. Use one-line [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `chore:`, `chore(data):`.

### Ground rules

- No login, no backend, no tracking: the site is a static export (see [AGENTS.md](AGENTS.md)).
- Resources are Google Drive links only.
- Interface text lives in `src/i18n/dictionaries/` (English and French, same keys).
- Mobile first and accessible: WCAG 2.2 AA, 44 px touch targets, logical CSS utilities (RTL-ready).

### Curriculum fixes

Module and track data lives in `content/faculties/informatique/tracks/*.yaml`. Never change an `id` (it is used in links and favorites): rename the `name` or set `status: archived` instead. Run `pnpm validate` after editing.

Questions? Open an issue.
