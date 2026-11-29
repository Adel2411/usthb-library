# 04 — Data model

There are two data sets with different owners and life cycles:

| Data set | Owner | Source of truth | Format | Changes |
|---|---|---|---|---|
| **Taxonomy** (faculties, programs, tracks, years, semesters, modules) | Maintainers | Repository | YAML | ~2× per year, by PR |
| **Resources** (Drive links + metadata) | Community + moderators | Google Sheet | JSON snapshot generated in the repository | Continuously, by sync |

## 1. Files

```
content/
├─ faculties.yaml
├─ faculties/<faculty-id>/faculty.yaml
├─ faculties/<faculty-id>/tracks/<track-id>.yaml
└─ resources/<faculty-id>.json        # GENERATED — header field "generated": true
```

## 2. Shared primitives

```ts
import { z } from "zod";

export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case ASCII id");
export const Locale = z.enum(["fr", "en"]);

/** French is required; English optional (falls back to French). */
export const LocalizedText = z.object({
  fr: z.string().min(1),
  en: z.string().min(1).optional(),
});

export const Status = z.enum(["active", "archived"]);
export const Confidence = z.enum(["confirmed", "inferred", "unknown"]);
export const Program = z.enum(["licence", "master", "ingenieur"]);
export const YearId = z.enum(["l1", "l2", "l3", "m1", "m2", "ing1", "ing2", "ing3", "ing4", "ing5"]);
export const SemesterId = z.enum(["s1","s2","s3","s4","s5","s6","s7","s8","s9","s10"]);
export const TeachingUnit = z.enum(["UEF", "UEM", "UED", "UET"]);
```

Year and semester enums cover every program. A schema refinement checks that a year only holds semesters that belong to it (L2 → S3/S4, M2 → S3/S4, ING3 → S5/S6, …).

## 3. Taxonomy schemas

### 3.1 Faculty registry — `content/faculties.yaml`

```yaml
- id: informatique
  name: { fr: "Faculté d'Informatique", en: "Faculty of Computer Science" }
  short: { fr: "Informatique", en: "Computer Science" }
  status: active          # only active faculties are built
```

### 3.2 Faculty — `faculty.yaml`

```ts
export const Faculty = z.object({
  id: Id,
  name: LocalizedText,
  departments: z.array(z.object({ id: Id, code: z.string(), name: LocalizedText })),
  programs: z.array(z.object({
    id: Program,
    name: LocalizedText,          // "Licence", "Master", "Ingénieur"
    description: LocalizedText.optional(),
    trackOrder: z.array(Id),      // display order of tracks
  })),
  links: z.array(z.object({       // official links shown on About and faculty pages
    label: LocalizedText,
    url: z.url(),
  })).default([]),
});
```

### 3.3 Track — `tracks/<id>.yaml`

```ts
export const ModuleDef = z.object({
  id: Id,                                    // permanent, in URLs
  code: z.string().min(1),                   // as students say it: "THL", "SYS.EXP1"
  name: LocalizedText,
  aliases: z.array(z.string()).default([]),  // search synonyms: ["theorie des langages", "langages formels"]
  unit: TeachingUnit.optional(),
  credits: z.number().int().positive().optional(),
  coefficient: z.number().int().positive().optional(),
  confidence: Confidence.default("confirmed"),
  status: Status.default("active"),
});

export const ModuleEntry = z.union([
  ModuleDef,
  z.object({ ref: Id }),                     // reuse a module defined in another track
]);

export const Track = z.object({
  id: Id,                                    // "licence-acad"
  program: Program,
  code: z.string(),                          // "ACAD"
  name: LocalizedText,                       // "Informatique académique"
  department: Id.optional(),                 // "diasd"
  status: Status.default("active"),
  mode: z.enum(["presential", "distance"]).default("presential"),
  inherits: z.array(z.object({ year: YearId, from: Id })).default([]),
  years: z.array(z.object({
    id: YearId,
    semesters: z.array(z.object({
      id: SemesterId,
      modules: z.array(ModuleEntry),
    })),
  })),
});
```

Example — `content/faculties/informatique/tracks/licence-acad.yaml`:

```yaml
id: licence-acad
program: licence
code: ACAD
name:
  fr: Informatique académique
  en: Computer Science (Academic)
department: diasd
inherits:
  - { year: l1, from: licence-l1 }
years:
  - id: l2
    semesters:
      - id: s3
        modules:
          - id: acad-asd
            code: ALGO.S.D
            name: { fr: Algorithmique et structures de données, en: Algorithms and Data Structures }
            aliases: [ASD, algo]
            unit: UEF
            credits: 6
            coefficient: 3
          - id: acad-anglais1
            code: ANG1
            name: { fr: Anglais 1, en: English 1 }
            unit: UET
      - id: s4
        modules:
          - id: acad-thl
            code: THL
            name: { fr: Théorie des langages, en: Formal Language Theory }
            aliases: [langages formels, automates]
```

### 3.4 Integrity rules (checked by `validate-content.ts` and by the build)

1. Module IDs are unique across the whole faculty. Track IDs are unique.
2. Every `ref` resolves to a module defined in some track of the same faculty.
3. Every `inherits.from` resolves to a track of the same program. The inherited track must define that year. No cycles.
4. A year holds only its own semesters (refinement above). Semesters inside a year are ordered.
5. `trackOrder` in `faculty.yaml` lists every track exactly once.
6. A module that has resources cannot be deleted. It must be archived. The validator fails if a resource targets an unknown module ID.

## 4. Resource schema

```ts
export const ResourceType = z.enum([
  "cours",      // lectures / slides
  "td",         // tutorials (travaux dirigés)
  "tp",         // labs (travaux pratiques)
  "examens",    // past exams, midterms (EMD, contrôle)
  "corriges",   // solutions
  "beskri",     // "séries Beskri": well-known USTHB compilations of exercises and past exams for a module
  "resumes",    // summaries, cheat sheets
  "projets",    // projects, mini-projects
  "livres",     // books, references
  "autre",
]);

export const ResourceTarget = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("module"), moduleId: Id }),
  z.object({
    kind: z.literal("collection"),       // a "whole year / whole track" drive
    trackId: Id,
    year: YearId.optional(),             // absent = the whole track
    semester: SemesterId.optional(),
  }),
]);

export const Resource = z.object({
  id: z.string().regex(/^res_[a-z0-9]{10}$/),
  faculty: Id,
  target: ResourceTarget,
  title: z.string().min(3).max(120),
  description: z.string().max(500).optional(),
  url: z.url(),                           // canonical Drive URL (see section 5)
  driveId: z.string().regex(/^[A-Za-z0-9_-]{10,}$/),
  driveType: z.enum(["folder", "file", "doc", "unknown"]),   // "unknown" = /open?id= links
  academicYear: z.string().regex(/^(20\d{2})-(20\d{2})$/).optional(),   // "2024-2025"
  types: z.array(ResourceType).min(1),
  languages: z.array(z.enum(["fr", "en"])).default(["fr"]),
  contributor: z.string().max(60).optional(),
  addedAt: z.iso.date(),                  // approval date
  status: z.enum(["active", "reported"]).default("active"),
});

export const ResourceFile = z.object({
  generated: z.literal(true),
  faculty: Id,
  syncedAt: z.iso.datetime(),
  count: z.number().int(),
  resources: z.array(Resource),
});
```

Notes:

- `academicYear` refinement: the second year equals the first year + 1.
- `archived` and `rejected` rows never reach the repository. The sync only exports `approved` and `reported` rows. `reported` resources are shown with a small "reported, may be unavailable" notice until a moderator resolves them.
- Sorting in the generated file: by `target` (kind, then ID), then `academicYear` descending, then `id`. Stable output gives clean git diffs.

### Resource ID

```
id = "res_" + base32(sha256(`${faculty}|${driveId}|${targetKey}`)).slice(0, 10).toLowerCase()
targetKey = "module:<moduleId>" | "collection:<trackId>:<year?>:<semester?>"
```

- Deterministic: the same Drive link on the same target always gets the same ID. Favorites survive re-syncs.
- It also deduplicates: two submissions of the same folder for the same module collapse into one. The earliest `addedAt` is kept, and contributor names are merged with ", ".
- The same folder may legitimately exist on two targets (for example a module drive and a whole-year drive). Different targets give different IDs.

## 5. Google Drive URL rules (`src/lib/drive.ts`)

The sync script and the UI share this module.

Accepted inputs (after trimming and removing tracking parameters):

| Pattern | Type | Canonical output |
|---|---|---|
| `https://drive.google.com/drive/folders/<id>` (also `/drive/u/<n>/folders/<id>`, `?usp=…`, `?resourcekey=…`) | folder | `https://drive.google.com/drive/folders/<id>` (+ `?resourcekey=<k>` if present) |
| `https://drive.google.com/file/d/<id>/view` (also `/edit`, `/preview`) | file | `https://drive.google.com/file/d/<id>/view` |
| `https://drive.google.com/open?id=<id>` | `unknown` | `https://drive.google.com/open?id=<id>` |
| `https://docs.google.com/{document,presentation,spreadsheets}/d/<id>/…` | doc | `https://docs.google.com/<kind>/d/<id>/view` |

Rejected: any other host, `http://`, shortened links (`goo.gl`, `bit.ly`), `forms` URLs, links with credentials, and IDs shorter than 10 characters.

- `resourcekey` must be kept. Older shared folders need it to open.
- The UI always opens links with `target="_blank" rel="noopener noreferrer"`. On Android this hands off to the Drive app when it is installed.

Unit tests cover each pattern, each rejection, and idempotence (`normalize(normalize(x)) === normalize(x)`).

## 6. Build-time artifacts

| Artifact | Path | Content | Used by |
|---|---|---|---|
| Catalog | `/data/catalog.json` | compact taxonomy + all resources (short keys) | favorites, recents, offline renderer |
| Search index | `/data/<locale>/search.json` | serialized MiniSearch index ([06-search.md](06-search.md)) | search, ⌘K |
| Module list | `/data/modules.csv` | `module_id,code,name_fr,track_id,year,semester,label` | Google Sheet `IMPORTDATA` dropdown |
| Sitemap | `/sitemap.xml` | all public URLs with hreflang alternates | SEO |
| Manifest | `/manifest.webmanifest` | PWA manifest | install |

Catalog shape (compact, about 100–150 KB gzip at 3,000 resources):

```ts
type Catalog = {
  v: 1;
  builtAt: string;
  faculties: { id: string; n: LocalizedText }[];
  tracks: { id: string; f: string; p: Program; c: string; n: LocalizedText; st?: "archived";
            y: { id: YearId; s: { id: SemesterId; m: string[] }[] }[] }[];   // module ids, inheritance resolved
  modules: Record<string, { c: string; n: LocalizedText; cf?: "inferred" | "unknown"; st?: "archived" }>;
  resources: { id: string; t: string /* targetKey */; ti: string; u: string; dt: "folder"|"file"|"doc"|"unknown";
               ay?: string; ty: ResourceType[]; co?: string; st?: "reported" }[];
};
```

## 7. Query layer

Files in `src/lib/content/`:

| File | Role |
|---|---|
| `schemas.ts` | Zod schemas (this document) |
| `model.ts` | pure graph builder + integrity checks (`buildFacultyContent`, `ContentError`) |
| `load.ts` | reads `content/` from disk (Node only); used by the build, `pnpm validate` and tests |
| `queries.ts` | `import "server-only"`; memoized `getContent()` + page queries + `staticParams` helpers |
| `ids.ts` | resource IDs, dedup, stable sort |
| `catalog.ts` | `catalog.json` and `modules.csv` builders |

`load.ts` deliberately has no `server-only` import, so plain `node` scripts can use it. Relative imports inside `src/lib/content` keep the `.ts` extension for the same reason (`allowImportingTsExtensions`). Set `USE_FIXTURES=1` to build with `tests/fixtures/resources/informatique.json` instead of the real resources.

Queries:

These are build-time functions. They are also used by `generateStaticParams`.

```ts
getFaculties(): Faculty[]
getFaculty(facultyId): Faculty
getTracks(facultyId, { includeArchived? }): Track[]
getTrack(facultyId, trackId): ResolvedTrack          // inheritance resolved
getTrackYear(facultyId, trackId, yearId): { semesters: { id; modules: Module[] }[]; collections: Resource[] }
getModule(facultyId, moduleId): Module & { slots: { trackId; yearId; semesterId }[] }  // all tracks sharing it
getModuleResources(facultyId, moduleId): Resource[]  // sorted: academicYear desc, then title
getStaticParams.* (one helper per dynamic route)
```

## 8. Versioning and migrations

- The catalog carries `v`. A breaking change bumps it. The client ignores a catalog with an unknown version and asks the user to reload.
- `localStorage` keys are versioned (`ul:v1:*`). Migration code reads `v1` and writes `v2` once.
- Module and track IDs never change. Renames only touch `name` and `code`.

## Contributed modules

Courses missing from the official programme are created from approved contributions (see [05](05-contribution-pipeline.md) §4). They live in the generated file `content/resources/<faculty>.modules.json` (`ContributedFile` in `schemas.ts`): `{ id, code, name, track, year, semester, addedAt }`. The loader adds each one to its track, year and semester, creating the year or semester when the track does not define it yet. The file is append-only so module ids stay permanent. A track YAML that defines the same id wins, which is how maintainers curate a contributed module (better name, English translation).

## Academic years and history

The curriculum changes between academic years (courses renamed, added, replaced; specialties opened or closed). History is kept, never overwritten. Modules, tracks and track years accept:

| Field | On | Meaning |
|---|---|---|
| `from` | module, track, track year | first academic year taught, e.g. `"2025-2026"` |
| `until` | module, track, track year | last academic year taught |
| `replacedBy` | module, track | id of what took over |
| `formerNames` | module | `[{ name, code?, until }]`: earlier names, newest first |

When `until` is before the running academic year (`currentAcademicYear()`, September to August), the content graph marks the module or track `archived`: pages list it under "Older curriculum", search shows it as such, and its resources stay reachable. Module, track and year pages show the range ("Taught 2023-2024 to 2024-2025"), the replacement and former names; former names stay searchable. Never delete a module or reuse its id: set `until` (and `replacedBy`). These fields describe history for students; they never restrict contributions. Older modules and tracks stay selectable in the contribution form, the moderators' `modules.csv` and the `add-drive` skill (marked "older curriculum"), contributed modules get no `from`, and a Drive is placed by its content, whatever its academic year: moderators decide.

The main source for these fields is the FINFO timetables, see [02](02-academic-taxonomy.md) §0.
