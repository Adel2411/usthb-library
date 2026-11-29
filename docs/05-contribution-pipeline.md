# 05 — Contribution pipeline (Form → Sheet → Action)

The goal: students add resources **without an account**, moderators approve them **without code**, and the site publishes them **without a server**.

```
┌──────────┐  prefilled link   ┌─────────────┐  auto   ┌──────────────────────────────┐
│ Website  │ ────────────────▶ │ Google Form │ ──────▶ │ Google Sheet                 │
│ module   │                   │ "Ajouter …" │         │  Responses  (+ moderation    │
│ page     │                   └─────────────┘         │              columns)        │
└──────────┘                                           │  Modules    = IMPORTDATA(csv)│
     ▲                                                 │  Published  = QUERY(approved)│
     │                                                 └──────────────┬───────────────┘
     │                                                    Publish to web (CSV, 1 tab)
     │                                                                ▼
     │      ┌──────────── GitHub Action: sync-resources (cron 6 h + manual) ────────────┐
     │      │ fetch CSV → parse → validate (Zod) → normalize Drive URL → dedupe         │
     │      │ → write content/resources/informatique.json → commit if changed           │
     │      │ → call deploy workflow                                                   │
     │      └──────────────────────────────────────────────────────────────────────────┘
     │                                         │
     └──────────── GitHub Pages ◀── deploy ────┘
```

> **Exact form content, Sheet columns and the Published query are in [17-google-forms-setup.md](17-google-forms-setup.md). It wins over this file where they differ.**

## 1. Google accounts and ownership

- Create one Google account for the project (for example `usthb.library@gmail.com`). It owns the Form and the Sheet. Moderators are added as **editors** of the Sheet only.
- Never use a personal account. The project must survive maintainer changes.
- Keep the account's 2FA recovery with at least two maintainers.

## 2. Form A — "Ajouter une ressource / Add a resource"

Settings:

- **Collect email addresses: OFF.** Do not require sign-in. Allow multiple responses.
- Confirmation message (FR + EN): thank the contributor, remind them that the Drive link must be shared as *"Anyone with the link — Viewer"*, and say that review takes up to 48 hours.
- Link the form to the project Sheet (Responses tab).

Fields (in order):

| # | Field | Type | Required | Validation / notes |
|---|---|---|---|---|
| 1 | Lien Google Drive / Google Drive link | Short answer | yes | Regex: `^https://(drive\|docs)\.google\.com/.+` |
| 2 | Titre / Title | Short answer | yes | 3–120 characters. Example: "TD corrigés 2023-2024" |
| 3 | Module (ID) | Short answer | no | **Prefilled** from the module page (`acad-thl`). Help text: "Leave empty if you don't know." |
| 4 | Parcours / Track | Dropdown | yes | Every track label ("L1 Informatique", "L2–L3 ACAD", …, "Master SII") plus "Autre / Other" |
| 5 | Année / Year | Dropdown | yes | L1, L2, L3, M1, M2, ING1 … ING5 |
| 6 | Semestre | Dropdown | yes | S1 … S10, "Toute l'année / Whole year" |
| 7 | Nom du module / Module name | Short answer | no | Free text, used when field 3 is empty |
| 8 | Portée / Scope | Multiple choice | yes | "Un module / One module" · "Toute l'année ou tout le parcours / Whole year or track" |
| 9 | Contenu / Content | Checkboxes | yes | Cours, TD, TP, Examens, Corrigés, Résumés, Projets, Livres, Autre |
| 10 | Année universitaire / Academic year | Dropdown | no | 2026-2027 … 2015-2016, "Plusieurs / Several", "Je ne sais pas" |
| 11 | Language | Checkboxes | no | French, English |
| 12 | Crédit (nom ou club) / Credit | Short answer | no | Max 60 characters. Shown publicly. Help text: "Optional. Do not enter personal contact info." |
| 13 | Remarques / Notes | Paragraph | no | For moderators only, never published |

One submission is one link. This keeps moderation, deduplication and IDs simple.

### Prefilled links

Google Forms supports prefilling: `…/viewform?usp=pp_url&entry.<FIELD_ID>=<value>`.

Get the field IDs once: Form → ⋮ → *Get pre-filled link* → fill dummy values → copy the link. Store them in `src/config/site.ts`:

```ts
export const forms = {
  submit: {
    url: "https://docs.google.com/forms/d/e/<FORM_A_ID>/viewform",
    fields: { moduleId: "entry.111", track: "entry.222", year: "entry.333",
              semester: "entry.444", moduleName: "entry.555", scope: "entry.666" },
  },
  report: {
    url: "https://docs.google.com/forms/d/e/<FORM_B_ID>/viewform",
    fields: { resourceId: "entry.777", resourceUrl: "entry.888" },
  },
} as const;
```

`src/lib/forms.ts` builds the URLs:

- From a **module page:** module ID, track label, year, semester, module name, scope = "Un module".
- From a **track-year page:** track, year, scope = "Toute l'année".
- From **elsewhere** (sidebar CTA): no prefill.

Dropdown values in the prefill must match the option labels exactly. The track labels live in one place (`site.ts`), and a unit test checks that each label is a valid option.

These IDs are public by nature (they are in the form HTML), so storing them in the repository is fine.

## 3. Form B — "Signaler un lien / Report a link"

| # | Field | Type | Required |
|---|---|---|---|
| 1 | Resource ID | Short answer (prefilled, help text "do not edit") | yes |
| 2 | Resource link | Short answer (prefilled) | yes |
| 3 | Problème / Problem | Multiple choice: Lien mort / Dead link · Accès privé / Private access · Mauvais module / Wrong module · Contenu inapproprié / Inappropriate · Autre / Other | yes |
| 4 | Détails | Paragraph | no |

Responses go to a **Reports** tab in the same Sheet.

## 4. The Sheet

### Tab `Responses` (linked to Form A)

Google Forms owns columns A–M. Moderators add columns **to the right**. Google Forms keeps appending new rows without touching them.

| Column | Name | Who fills it | Notes |
|---|---|---|---|
| N | `status` | moderator | Dropdown: `pending` (default, empty means pending) · `approved` · `rejected` · `reported` · `archived` |
| O | `module_id` | moderator | Dropdown validated against `Modules!A2:A`. Required when scope = one module. Prefilled value from field 3 can be copied by formula: `=IF(D2<>"", D2, "")` in a helper column |
| P | `collection_track` | moderator | Dropdown of track IDs. Used when scope = whole year/track |
| Q | `collection_year` | moderator | l1…ing5 or empty |
| R | `collection_semester` | moderator | s1…s10 or empty |
| S | `title_final` | moderator (optional) | Overrides the contributor's title when not empty |
| T | `types_final` | moderator (optional) | Comma list of type IDs; overrides field 9 |
| U | `approved_at` | moderator | Date. Data validation: date |
| V | `mod_notes` | moderator | Internal only, never published |

Conditional formatting: red row when `status` = approved but `module_id` and `collection_track` are both empty. That row would fail validation.

### Tab `Modules`

```
A1: =IMPORTDATA("https://adel2411.github.io/usthb-library/data/modules.csv")
```

The site publishes its own module list (ID, code, French name, track, year, semester, readable label). Moderators pick valid IDs from a dropdown that is always up to date after each deploy. Create the `module_id` dropdown with *Data validation → Dropdown (from a range) → `Modules!A2:A`*.

### Tab `Published` (the only public tab)

A formula view of approved rows with **public columns only**:

```
=QUERY(Responses!A:V,
  "select N, B, C, O, P, Q, R, S, T, I, J, K, L, U
   where N = 'approved' or N = 'reported'", 1)
```

(Adjust letters to the final layout.) This tab never contains notes, moderator notes, or timestamps that could identify contributors.

Publish it: *File → Share → Publish to web → choose tab "Published" → CSV → Publish.* The URL looks like:

```
https://docs.google.com/spreadsheets/d/e/<PUB_ID>/pub?gid=<GID>&single=true&output=csv
```

Store it as a **GitHub Actions repository variable** `RESOURCES_CSV_URL`. It is not a secret, but keeping it out of the code makes rotation easy. Google refreshes published CSVs about every 5 minutes.

### Tab `Reports` (linked to Form B)

Moderators handle each report:

1. Open the link.
2. If it is dead, private or inappropriate: set the resource row's `status` = `archived` in `Responses`. The next sync removes it from the site.
3. If it is on the wrong module: fix `module_id`. The resource ID changes; that is acceptable.
4. If it is temporarily unclear: set `status` = `reported`. The site shows a warning.
5. Mark the report row done (add a `handled` column).

## 4b. Implementation status

Code side is done (Phase 6). What remains is track B2, done by a maintainer in Google:

1. Create Form A and Form B with the fields above. **Copy the option labels from `/data/form-options.txt`** on the deployed site (track, year, semester, scope, content, language) — prefilled links and the sync script depend on those exact strings.
2. Put the form URLs and `entry.N` IDs into `src/config/forms.ts` (until then, every "Ajouter une ressource" button and "Signaler" link falls back to the Contribute page).
3. Build the Sheet tabs. The `Published` tab must expose these **header names** (any order): `status, url, title, title_final, form_module_id, form_track, form_year, form_semester, form_scope, module_id, collection_track, collection_year, collection_semester, types, types_final, academic_year, languages, contributor, approved_at`.
4. Publish the `Published` tab as CSV and set the repository variable `RESOURCES_CSV_URL`. The sync workflow skips cleanly until it exists.

Code map: `src/config/forms.ts` (IDs + option labels), `src/lib/forms.ts` (prefill URLs), `src/lib/csv.ts` (CSV parser, no dependency), `src/lib/content/sync.ts` (row → resource rules), `scripts/sync-resources.ts`, `.github/workflows/sync-resources.yml`.

## 5. Sync script (`scripts/sync-resources.ts`)

Algorithm:

1. `fetch(RESOURCES_CSV_URL)` with a 30-second timeout and 3 retries with backoff. Abort without changing anything if the response is not CSV or has 0 data rows while the current JSON has more than 20 resources. This guards against a broken or unpublished sheet wiping the catalog.
2. Parse with the built-in RFC 4180 parser (`src/lib/csv.ts`), header row → object keys.
3. Map each row to a candidate:
   - `url` → `normalizeDriveUrl()` (see [04-data-model.md](04-data-model.md) §5). Reject on failure.
   - target: `module_id` → `{kind:"module"}`, else `collection_*` → `{kind:"collection"}`, else reject.
   - `title` = `title_final || title`. Trim, collapse whitespace, strip control characters, enforce length.
   - `types` = `types_final` or the checkbox labels mapped to type IDs.
   - `academicYear` from the dropdown ("2024-2025" → keep; "Plusieurs"/"Je ne sais pas" → omit).
   - `contributor`: trim; drop if it contains an email address, a phone number or a URL (regex check).
   - `addedAt` = `approved_at` or today.
4. Validate with the `Resource` schema. Check that `moduleId` and `trackId` exist in the taxonomy (same loader as the build).
5. Compute IDs, deduplicate (§4 of the data model), sort.
6. Write `content/resources/informatique.json` (2-space JSON, trailing newline).
7. Print a job summary: added, removed, changed, and rejected rows with the row number and reason, so moderators can fix them.

Rejected rows never fail the job. A crash (network, schema bug) does fail it, and GitHub emails the maintainers.

## 6. GitHub Actions

### `sync-resources.yml`

```yaml
name: Sync resources
on:
  schedule: [{ cron: "17 */6 * * *" }]   # every 6 hours, off the hour
  workflow_dispatch: {}                  # "Run workflow" button for moderators
permissions:
  contents: write
concurrency: { group: sync-resources, cancel-in-progress: false }
jobs:
  sync:
    runs-on: ubuntu-latest
    outputs:
      changed: ${{ steps.commit.outputs.changed }}
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v5
        with: { node-version: 26, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm sync:resources
        env: { RESOURCES_CSV_URL: "${{ vars.RESOURCES_CSV_URL }}" }
      - id: commit
        run: |
          if git diff --quiet; then echo "changed=false" >> "$GITHUB_OUTPUT"; exit 0; fi
          git config user.name "usthb-library-bot"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git commit -am "chore(data): sync resources"
          git push
          echo "changed=true" >> "$GITHUB_OUTPUT"
  deploy:
    needs: sync
    if: needs.sync.outputs.changed == 'true'
    uses: ./.github/workflows/deploy.yml
    permissions: { contents: read, pages: write, id-token: write }
```

Why the explicit `deploy` job: commits pushed with the default `GITHUB_TOKEN` **do not trigger** other workflows (such as `deploy.yml` `on: push`). Calling the reusable deploy workflow fixes this without a personal access token.

Pin action versions to the current major when implementing.

## 7. Moderator guide (to publish on the About page and in the Sheet)

1. Open the Sheet, filter `status` = empty.
2. For each row: open the link in a private window. Check that it opens without sign-in, that the content matches, and that it is not spam or a commercial book.
3. Choose `module_id` (or the collection columns), optionally fix the title and types, set `status` = `approved`, set `approved_at` = today.
4. Wait for the next sync, or press *Run workflow* on the "Sync resources" Action.
5. Check the Action summary for rejected rows.

Target: every submission handled within 48 hours.

## 8. Abuse and privacy

- The form collects no email address. The only optional personal field is the credit name, and the sync filters out contact details.
- Every link is reviewed by a human before it is published. URL validation accepts Google Drive/Docs hosts only.
- Takedown: a copyright holder writes to the project email (About page). A moderator sets `archived`. The link is gone after the next sync (≤ 6 hours, or immediately with *Run workflow*).
- Spam floods: temporarily close the form (*Responses → Accepting responses: off*) and show a banner (`site.ts` flag).
