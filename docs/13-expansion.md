# 13 — Expansion: more faculties

The MVP ships with one faculty (`informatique`) and two locales (`fr`, `en`). These are the planned growth paths and what was already done to keep them cheap.

## 1. Adding a faculty

USTHB has 9 faculties (Biological Sciences, Chemistry, Civil Engineering, Earth Sciences, Electrical Engineering, Computer Science, Mathematics, Physics, Process and Mechanical Engineering).

### Already in place (MVP)

- The faculty is a URL segment: `/{locale}/{faculty}/…`.
- Every schema carries `faculty`. Module and track IDs are unique **per faculty**, and all lookups are keyed by `(faculty, id)`.
- `content/faculties.yaml` registry with `status`.
- Resources are stored per faculty: `content/resources/<faculty>.json`.

### Steps for a new faculty (for example `mathematiques`)

1. **Research** its programs and modules, the same way as [02-academic-taxonomy.md](02-academic-taxonomy.md) (program pages + current timetables).
2. **Taxonomy:** create `content/faculties/mathematiques/faculty.yaml` and `tracks/*.yaml`. Add the faculty to `faculties.yaml` with `status: active`.
3. **Form:** add the new faculty's tracks to Form A's "Parcours" dropdown (labels prefixed by the faculty, for example "Maths — L2 Mathématiques fondamentales"), or create one form per faculty when the list gets too long. Add the entry IDs in `site.ts`.
4. **Sheet:** either one `Responses` tab shared by all faculties (add a `faculty` moderation column) or one Sheet per faculty with its own moderators. The sync script reads one published CSV per faculty (`RESOURCES_CSV_URL_<FACULTY>`) and writes `content/resources/<faculty>.json`.
5. **Search and catalog:** split per faculty once there are several:
   - `/data/<faculty>/catalog.json` and `/data/<locale>/<faculty>/search.json`.
   - The home page searches the student's faculty (from my track) by default, with an "all faculties" toggle that loads the other indexes on demand.
   - Precache only the student's faculty data. Others are cached at runtime.
6. **Home page:** with more than one active faculty, `/{locale}/` shows a faculty picker (or jumps to the saved faculty from my track). My track gains a faculty step (Faculty → Program → Track → Year).
7. **Design:** optional per-faculty accent hue for tiles, keeping USTHB blue as the global accent.

Growth estimate: about 350 modules per faculty → about 3,000 modules and 30,000 resources across USTHB. Per-faculty catalogs stay around 200 KB gzip. Build time grows linearly (about 8,000 pages ≈ 3–5 minutes), which is fine for a site rebuilt a few times a day. If builds ever become slow, resource-only changes could skip unchanged faculties (build cache) before considering anything more complex.


## 2. Other future ideas (not planned)

| Idea | Note |
|---|---|
| Semester calendar links (exam schedules per track) | Links only, from the faculty site; fits the static model |
| "Collections" curated by clubs | A collection target type already exists |
| Per-resource QR codes for classrooms | Pure client-side generation |
| Moderator dashboard | The Sheet is enough; a static stats page generated at build (counts per track, modules without resources) is a cheap, useful P2 |
| Contributor leaderboard | Possible from credit names, but it encourages spam. Avoid. |
