// Search index configuration shared by the build (index) and the browser (query). docs/06-search.md.
// MiniSearch.loadJSON requires the exact same options on both sides.
import type { Options } from "minisearch";

export type SearchKind = "module" | "track" | "resource";

export type SearchDoc = {
  id: string; // "m:acad-thl", "t:licence-acad", "r:res_xxx"
  kind: SearchKind;
  code: string;
  codeCompact: string;
  name: string;
  alt: string;
  context: string;
  href: string; // internal path (modules, tracks) or external Drive URL (resources)
  trackIds: string; // space-separated, for "my track" boosting
  archived: boolean;
  /** Tie-breakers: position of the owning track in the faculty order (L1 first), resource count. */
  rank: number;
  resources: number;
};

export type StoredDoc = Pick<SearchDoc, "kind" | "code" | "codeCompact" | "name" | "context" | "href" | "trackIds" | "archived" | "rank" | "resources">;

const STOPWORDS = new Set(["de", "des", "du", "et", "la", "le", "les", "l", "d", "a", "au", "aux", "en", "pour", "un", "une", "the", "of", "and", "to", "in"]);

/** Lowercase, strip accents. */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** "SYS.EXP1" → "sysexp1", "STR M1" → "strm1". */
export const compact = (text: string) => fold(text).replace(/[^a-z0-9]/g, "");

export const searchOptions: Options<SearchDoc> = {
  idField: "id",
  fields: ["code", "codeCompact", "name", "alt", "context"],
  storeFields: ["kind", "code", "codeCompact", "name", "context", "href", "trackIds", "archived", "rank", "resources"],
  tokenize: (text) => text.split(/[\s\-_/.,:;()'’+]+/u).filter(Boolean),
  processTerm: (term) => {
    const t = fold(term);
    return t && !STOPWORDS.has(t) ? t : null;
  },
  searchOptions: {
    boost: { code: 5, codeCompact: 5, name: 3, alt: 1.5, context: 0.5 },
    prefix: true,
    fuzzy: (term) => (term.length >= 5 ? 0.2 : term.length >= 4 ? 0.1 : false),
    combineWith: "AND",
  },
};
