# 17. Google Forms and Sheet setup (exact content)

Everything here is in English and must be typed **exactly** as written: the site pre-fills these answers and the sync script reads them back. Option lists are also published at <https://library.microclub.info/data/form-options.txt>.

## 0. How the site maps answers to modules

Google Forms has no dynamic dropdowns, so the module is not picked from a list of 417 entries. Instead:

| Situation | What lands in the Sheet | Who decides the module | Moderator work |
|---|---|---|---|
| Student clicks **Add a resource** on a module page | The site opens Form A with **Module ID** already filled (for example `acad-thl`), plus Track, Year, Semester and "One module" | the site (exact ID) | approve only |
| Student clicks **Add a resource** on a year page | Pre-filled Track (`L2–L3 ACAD`), Year (`L2`) and "A whole year or track" | the dropdown answers (exact labels) | approve only |
| Student opens the form from the Contribute page or the header | **Module ID** empty; the student types **Module name** freely ("THL", "théorie des langages") | the moderator | pick `module_id` from a dropdown, then approve |
| Student edits or breaks the pre-filled Module ID | Validation blocks wrong formats; the sync rejects unknown IDs with a reason | the moderator | fix `module_id`, approve |

Rules behind this (from Google's documentation):

- A pre-filled link only sets a starting value; it does not lock the field. That is why the moderator columns can override anything.
- Each question has a fixed `entry.N` ID. Deleting a question and adding it again creates a new ID, so never delete a question after the IDs are in the code; edit it instead.
- "Matches" in regex validation tests the whole answer.

The free-text **Module name** is never read by the code. It only helps the moderator choose the right `module_id`.

## 1. Form A: Add a resource

Create it at <https://forms.google.com> while signed in to the project Google account.

**Form title:** `USTHB Library: Add a resource`

**Form description:**

> Share a Google Drive link with USTHB students. It takes one minute and needs no account.
> Before sending, set the link to "Anyone with the link, Viewer" in Google Drive.
> A moderator checks every link. It goes live within 48 hours.

### Section 1: The link

| # | Question (exact title) | Type | Required | Options / validation / help text |
|---|---|---|---|---|
| 1 | Google Drive link | Short answer | Yes | Response validation: **Regular expression → Matches** → `https://(drive\|docs)\.google\.com/.+` (type it without the backslash before the pipe: `https://(drive|docs)\.google\.com/.+`). Error text: `Paste a Google Drive or Google Docs link.` |
| 2 | Title | Short answer | Yes | Help text: `Example: THL exams with solutions`. Validation: **Regular expression → Matches** → `.{3,120}`. Error text: `Between 3 and 120 characters.` |
| 3 | What it contains | Checkboxes | Yes | `Lectures`, `Tutorials (TD)`, `Labs (TP)`, `Exams`, `Solutions`, `Summaries`, `Projects`, `Books`, `Other` |
| 4 | Academic year | Dropdown | No | `2026-2027`, `2025-2026`, `2024-2025`, `2023-2024`, `2022-2023`, `2021-2022`, `2020-2021`, `2019-2020`, `2018-2019`, `2017-2018`, `2016-2017`, `2015-2016`, `Several years`, `Not sure` |
| 5 | Language | Checkboxes | No | `French`, `English` |

### Section 2: Where it belongs

Section description: `If you came from a module page, this part is already filled in. Just check it.`

| # | Question (exact title) | Type | Required | Options / validation / help text |
|---|---|---|---|---|
| 6 | Module ID | Short answer | No | Help text: `Filled in automatically from the module page. Leave it as it is, or leave it empty.` Validation: **Regular expression → Matches** → `[a-z0-9]+(-[a-z0-9]+)*`. Error text: `Leave this as filled in by the site, or empty.` |
| 7 | Track | Dropdown | Yes | `L1 INFO`, `L2–L3 ACAD`, `L2–L3 ISIL`, `L1–L3 SIGL`, `ING1–ING2 TC`, `ING3–ING5 SOFT`, `ING3–ING5 SEC`, `ING1–ING4 IA`, `M1–M2 IL`, `M1–M2 RSD`, `M1–M2 SII`, `M1–M2 SSI`, `M1–M2 HPC`, `M1–M2 BIOINFO`, `M1–M2 IV`, `M1–M2 BIGDATA`, `Other` (copy them from `/data/form-options.txt`: the dash is an en dash `–`) |
| 8 | Year | Dropdown | Yes | `L1`, `L2`, `L3`, `ING1`, `ING2`, `ING3`, `ING4`, `ING5`, `M1`, `M2` |
| 9 | Semester | Dropdown | Yes | `S1` … `S10`, `Whole year` |
| 10 | Module name | Short answer | No | Help text: `Only if Module ID is empty. The module code or name, for example THL.` |
| 11 | This link covers | Multiple choice | Yes | `One module`, `A whole year or track` |

### Section 3: Credit

| # | Question (exact title) | Type | Required | Options / validation / help text |
|---|---|---|---|---|
| 12 | Credit | Short answer | No | Help text: `Your name or club, shown on the resource. No email or phone number.` Validation: **Regular expression → Doesn't contain** → `@\|https?://\|[0-9]{6,}` (typed `@|https?://|[0-9]{6,}`). Error text: `No contact details, just a name or club.` |
| 13 | Notes for the moderator | Paragraph | No | Help text: `Optional. Not published.` |

### Settings (gear tab)

- **Responses:** Collect email addresses → `Do not collect`. Limit to 1 response → off. Allow response editing → off.
- **Presentation:** Confirmation message:
  > Thanks! A moderator will check your link within 48 hours. Make sure it's shared as "Anyone with the link, Viewer".
- Show progress bar → on.

### Link to the Sheet

**Responses** tab → green Sheets icon → **Create a new spreadsheet** → name it `USTHB Library moderation`.

## 2. Form B: Report a link

**Form title:** `USTHB Library: Report a link`

**Form description:**

> Tell us about a dead, private or misplaced link. The first two answers are filled in from the site.

| # | Question (exact title) | Type | Required | Options / validation / help text |
|---|---|---|---|---|
| 1 | Resource ID | Short answer | Yes | Help text: `Filled in automatically. Don't change it.` Validation: **Regular expression → Matches** → `res_[a-z0-9]{10}` |
| 2 | Resource link | Short answer | Yes | Help text: `Filled in automatically.` |
| 3 | Problem | Multiple choice | Yes | `Dead link`, `Private access`, `Wrong module`, `Inappropriate content`, `Other` |
| 4 | Details | Paragraph | No | Help text: `Optional.` |

Settings: same as Form A (no emails). Confirmation message: `Thanks, a moderator will look at it.`

Link it: **Responses** → Sheets icon → **Select existing spreadsheet** → `USTHB Library moderation`. It creates a second tab; rename it `Reports`.

## 3. Get the entry IDs (send them to the maintainer)

For each form: **⋮ (top right) → Get pre-filled link**, type a dummy value in the fields below, click **Get link**, copy it.

- **Form A:** Module ID (`x`), Track (choose any), Year, Semester, Module name (`x`), This link covers.
- **Form B:** Resource ID (`res_aaaaaaaaaa`), Resource link (`x`).

The copied link looks like `https://docs.google.com/forms/d/e/1FAIpQL…/viewform?usp=pp_url&entry.111=x&entry.222=L1+INFO…`. Send both links: the maintainer puts the form URL and each `entry.N` into `src/config/forms.ts`.

## 4. The Sheet

### Tab `Responses` (created by Form A)

Google writes one column per question, in form order:

| Col | Header | Col | Header |
|---|---|---|---|
| A | Timestamp | H | Track |
| B | Google Drive link | I | Year |
| C | Title | J | Semester |
| D | What it contains | K | Module name |
| E | Academic year | L | This link covers |
| F | Language | M | Credit |
| G | Module ID | N | Notes for the moderator |

Add the moderator columns to the right (Google keeps filling A to N):

| Col | Header | How to set it up |
|---|---|---|
| O | status | Data → Data validation → Dropdown: `approved`, `rejected`, `reported`, `archived`. Empty means "to review". |
| P | module_id | Dropdown from a range: `Modules!A2:A`. Fill **only** when G is empty or wrong. |
| Q | collection_track | Fill only to override a whole-year drive (track id, for example `licence-acad`). Usually empty. |
| R | collection_year | Override only (`l2`). Usually empty. |
| S | collection_semester | Override only (`s3`). Usually empty. |
| T | title_final | Optional: a cleaner title. |
| U | types_final | Optional: comma list of ids (`cours,examens`) to override D. |
| V | approved_at | Format → Number → Custom date and time → `yyyy-mm-dd`. Type the approval date. |
| W | mod_notes | Internal, never published. |

### Tab `Modules`

Cell A1: `=IMPORTDATA("https://library.microclub.info/data/modules.csv")`. It lists every valid module ID and refreshes on its own.

### Tab `Published` (the only public tab)

Cell A1:

```
=QUERY(Responses!A:W, "select O, B, C, T, G, H, I, J, L, P, Q, R, S, D, U, E, F, M, V where O = 'approved' or O = 'reported' label O 'status', B 'url', C 'title', T 'title_final', G 'form_module_id', H 'form_track', I 'form_year', J 'form_semester', L 'form_scope', P 'module_id', Q 'collection_track', R 'collection_year', S 'collection_semester', D 'types', U 'types_final', E 'academic_year', F 'languages', M 'contributor', V 'approved_at'", 1)
```

The headers this produces are exactly what the sync expects. Notes (N, W) and timestamps never leave the Sheet.

### Publish it and give the link to GitHub

1. File → Share → **Publish to web** → **Link** → choose the `Published` sheet and **Comma-separated values (.csv)** → keep "Automatically republish when changes are made" on → **Publish**.
2. Copy the link (it ends with `output=csv`).
3. GitHub → repository → Settings → Secrets and variables → Actions → **Variables** → New repository variable: name `RESOURCES_CSV_URL`, value the link.
4. Actions → **Sync resources** → Run workflow. The run summary shows rows read, published and rejected (with the row number and reason).

## 5. Moderating

**New submission:**

1. Filter `Responses` on an empty `status`.
2. Open the Drive link in a private window: it must open without signing in.
3. If **Module ID** (G) is filled, nothing to pick. If it's empty, read **Module name** (K) and choose the right `module_id` (P) from the dropdown. For "A whole year or track" with Track and Year answered, nothing to pick either.
4. Set `status` = `approved` and `approved_at` = today. It goes live at the next sync (every 6 hours) or right away with **Run workflow**.

**Report (tab `Reports`):** copy the **Resource link**, search for it in `Responses` (Ctrl+F), then set that row's `status` to `archived` (removed at the next sync) or fix its `module_id`.
