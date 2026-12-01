// Query side of search: ranking and grouping on top of MiniSearch. Pure (no fetch), unit-tested.
import type MiniSearch from "minisearch";
import type { SearchResult } from "minisearch";
import { compact, type SearchDoc, type SearchKind, type StoredDoc } from "./options";

/** `also`: contexts of other modules with the same code and name, merged into this result (shown as track chips). */
export type Hit = StoredDoc & { id: string; score: number; also: { id: string; context: string; href: string }[] };
export type GroupedHits = Record<SearchKind, Hit[]>;

const LIMITS: Record<SearchKind, number> = { module: 8, track: 3, resource: 6 };
const KIND_WEIGHT: Record<SearchKind, number> = { module: 1.2, track: 1.1, resource: 1 };

export type RankOptions = {
  /** Track ids of the student's saved track (Phase 5): their modules rank higher. */
  myTracks?: string[];
};

export function searchIndex(index: MiniSearch<SearchDoc>, query: string, { myTracks = [] }: RankOptions = {}): GroupedHits {
  const empty: GroupedHits = { module: [], track: [], resource: [] };
  const q = query.trim();
  if (!q) return empty;
  const qCompact = compact(q);

  const merged = new Map<string, SearchResult>();
  const add = (results: SearchResult[]) => {
    for (const r of results) {
      const prev = merged.get(r.id as string);
      if (!prev || prev.score < r.score) merged.set(r.id as string, r);
    }
  };

  add(index.search(q));
  // "sys exp 1" / "SYS.EXP1" → also match the compact code "sysexp1".
  if (qCompact.length >= 2) add(index.search(qCompact, { fields: ["codeCompact"], prefix: true, fuzzy: false, combineWith: "OR" }));
  // Never show an empty list for a long, partly wrong query.
  if (merged.size === 0) add(index.search(q, { combineWith: "OR" }));

  const hits: Hit[] = [...merged.values()].map((r) => {
    const doc = r as unknown as StoredDoc & { id: string };
    let score = r.score * KIND_WEIGHT[doc.kind] + Math.log1p(doc.resources) * 0.5 - doc.rank * 0.01;
    // Code match (exact or prefix): pin above name matches. Several modules can share a code (THL in ACAD and
    // ING): order them by curriculum (Licence before Engineering before Master), then usefulness (resources).
    // An exact code wins a small bonus but never jumps a whole cycle: "algo" lists L1–L2 before M1 IV ALGO.
    if (doc.codeCompact && qCompact.length >= 2 && doc.codeCompact.startsWith(qCompact))
      score = 1000 - doc.rank * 3 + Math.log1p(doc.resources) * 3 + (doc.codeCompact === qCompact ? 10 : 0) + r.score * 0.001;
    if (myTracks.length && doc.trackIds.split(" ").some((id) => myTracks.includes(id))) score *= 1.5;
    if (doc.archived) score *= 0.3;
    return {
      id: doc.id,
      kind: doc.kind,
      code: doc.code,
      codeCompact: doc.codeCompact,
      name: doc.name,
      context: doc.context,
      href: doc.href,
      trackIds: doc.trackIds,
      archived: doc.archived,
      rank: doc.rank,
      resources: doc.resources,
      score,
      also: [],
    };
  });

  hits.sort((a, b) => b.score - a.score);
  // Same code and name in several tracks ("ALGO REP" in three Masters): one result, the others as chips.
  const seen = new Map<string, Hit>();
  for (const hit of hits) {
    const key = hit.kind === "module" ? `${hit.codeCompact}|${compact(hit.name)}` : hit.id;
    const first = seen.get(key);
    if (first) {
      first.also.push({ id: hit.id, context: hit.context, href: hit.href });
      first.resources += hit.resources;
      continue;
    }
    seen.set(key, hit);
    if (empty[hit.kind].length < LIMITS[hit.kind]) empty[hit.kind].push(hit);
  }
  return empty;
}

/** Groups in display order: the group holding the best hit comes first (an exact track code shows tracks first). */
export function orderedGroups(groups: GroupedHits): { kind: SearchKind; hits: Hit[] }[] {
  return (["module", "track", "resource"] as const)
    .map((kind) => ({ kind, hits: groups[kind] }))
    .filter((g) => g.hits.length > 0)
    .sort((a, b) => (b.hits[0]?.score ?? 0) - (a.hits[0]?.score ?? 0));
}

/** Flat, display-ordered list for keyboard navigation and tests. */
export const flatten = (groups: GroupedHits): Hit[] => orderedGroups(groups).flatMap((g) => g.hits);
