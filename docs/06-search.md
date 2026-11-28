# 06 — Search

Search is the primary way in. It must be instant, offline, forgiving with accents and typos, and it must understand how students write module codes.

## 1. Requirements

- Queries like `thl`, `THL`, `théorie lang`, `theorie des langages`, `sys exp 1`, `sysexp1`, `SYS.EXP1`, `algo 2`, `bdd`, `meta` must all find the right module.
- Results in under 16 ms per keystroke on a mid-range Android phone.
- Works offline once the index is cached.
- No server, no third-party search service.
- Index downloaded only when needed, not on first paint.

## 2. Library choice

| Option | Size (gz) | Pros | Cons | Verdict |
|---|---|---|---|---|
| **MiniSearch 7** | ~7 KB | Prefix + fuzzy search, field boosts, custom tokenizer and term processing, `toJSON` / `loadJSON` to ship a prebuilt index, mature | Single-threaded (fine at our size) | **Chosen** |
| Orama 3 | ~20 KB+ | Rich features (facets, vector search) | Bigger; features we don't need | Not needed |
| FlexSearch 0.8 | ~6–10 KB | Very fast | Weaker API for structured results; harder serialization story | Not needed |
| Fuse.js 7 | ~6 KB | Simple fuzzy matching | Slow on thousands of docs (linear scan); no real index | Rejected |
| Pagefind 1.6 | chunked | Great for large content sites, indexes the built HTML | Page-level results, not structured module/track/resource results; less control over ranking | Rejected |

Expected corpus: about 350 modules, 17 tracks and up to 5,000 resources. The serialized index is roughly 150–300 KB raw, 40–80 KB gzip.

## 3. Documents

One index per locale (`/data/fr/search.json`, `/data/en/search.json`). Same documents, localized display fields.

```ts
type SearchDoc =
  | { id: `m:${string}`; kind: "module";  code: string; codeCompact: string; name: string;
      alt: string /* other-locale name + aliases */; context: string /* "L2 ACAD · S4" */; trackIds: string[] }
  | { id: `t:${string}`; kind: "track";   code: string; codeCompact: string; name: string; alt: string; context: string }
  | { id: `r:${string}`; kind: "resource"; name: string /* title */; context: string /* module code + name */;
      moduleId?: string; url: string };
```

- `codeCompact` is the code without separators: `SYS.EXP1` → `sysexp1`, `ALGO.S.D` → `algosd`, `STR M1` → `strm1`.
- Track documents get synonyms in `alt`: `licence-isil` → "ISIL, systemes d'information et logiciels, L2 ISIL, L3 ISIL".

## 4. Index options

```ts
export const searchOptions = {
  idField: "id",
  fields: ["code", "codeCompact", "name", "alt", "context"],
  storeFields: ["kind", "code", "name", "context", "moduleId", "url", "trackIds"],
  processTerm: (term: string) => {
    const t = term.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
    return STOPWORDS.has(t) ? null : t;           // de, des, du, et, la, le, les, l, d, a, au, aux, en, pour, the, of, and
  },
  tokenize: (text: string) => text.split(/[\s\-_/.,:;()']+/u).filter(Boolean),
  searchOptions: {
    boost: { code: 5, codeCompact: 5, name: 3, alt: 1.5, context: 0.5 },
    prefix: true,
    fuzzy: (term: string) => (term.length >= 5 ? 0.2 : term.length >= 4 ? 0.1 : false),
    combineWith: "AND",
  },
} as const;
```

- The **same** `searchOptions` object is imported by the build-time route handler and by the client. `MiniSearch.loadJSON` requires identical options.
- The query is also tested compacted: `sys exp 1` produces an extra `codeCompact` query `sysexp1`. Results are merged with the best score kept.
- If an `AND` query returns nothing, it is retried with `OR` so the user never sees an empty list for a long, partly wrong query.

## 5. Ranking adjustments

Applied on top of the MiniSearch score:

1. **Exact code match** (`thl` = code `THL`): ×3, pinned first.
2. **My track** boost: modules in the user's saved track and year ×1.5, other years of the same track ×1.2. This is done with `boostDocument` at query time, so the index stays generic.
3. **Kind order** for ties: module > track > resource.
4. **Archived** modules and tracks ×0.3, labelled "Ancien programme / Older curriculum".
5. Result groups: *Modules* (max 8), *Parcours* (max 3), *Ressources* (max 6), with "See all" expanding a group.

## 6. Loading strategy

```
first paint ─▶ idle (requestIdleCallback, or 2 s timeout) ─▶ fetch /data/<locale>/search.json (low priority)
user focuses search / presses ⌘K before that ─▶ fetch immediately, show "Chargement…" row
```

- The service worker precaches both locale indexes, so after the first visit search is instant and offline.
- The parsed index is kept in a module-level singleton (one parse per session).
- Before the index is ready, the palette shows favorites and recents (from `localStorage` + catalog), so it is useful immediately.

## 7. UI surfaces

### Home search (hero)

- Big input, 16 px text (avoids iOS zoom), placeholder rotates through real examples: "THL", "Algorithmique 2", "Bases de données", "M1 SII".
- Results drop down below the input as the user types (debounce 0 ms; MiniSearch is fast enough).
- Enter → first result. Arrow keys move. Esc clears.

### Command palette (⌘K / Ctrl+K, `/` key, search icon on phones)

- Built with `cmdk` inside a Base UI `Dialog`. Full-screen sheet on phones.
- Same engine and grouping. Actions: module → navigate to the module page; track → navigate to the track page; resource → open Drive in a new tab and add it to recents.
- Extra commands when the query is empty: "Changer mon parcours", "Mes favoris", "Ajouter une ressource", "Thème clair/sombre", "English / Français".

### Module page filter

Not a search. A client-side filter on the already-rendered resource list (type chips + academic year select). No index needed.

## 8. Testing

Golden-query tests in Vitest load the built index and check the top result:

| Query | Expected first result |
|---|---|
| `thl` | `acad-thl` (or `ing-thl` when my track is ING) |
| `theorie des langages` | a THL module |
| `sysexp1` / `sys exp 1` / `SYS.EXP1` | `acad-se1` |
| `algo2` | `l1-algo2` |
| `bdd` | a databases module |
| `meta` | `sii-metaheuristiques` |
| `acad` | track `licence-acad` |
| `cryptographie` | `ssi-crypto` / `sec-crypto` |

A performance test runs 1,000 random queries and asserts p95 < 5 ms in Node (as a proxy for the browser).
