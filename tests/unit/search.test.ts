import MiniSearch from "minisearch";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { buildSearchDocs } from "@/features/search/documents";
import { flatten, searchIndex } from "@/features/search/engine";
import { searchOptions, type SearchDoc } from "@/features/search/options";
import { loadContent } from "@/lib/content/load";

const content = loadContent({ fixtures: true });

function buildIndex(locale: "fr" | "en") {
  const index = new MiniSearch<SearchDoc>(searchOptions);
  index.addAll(buildSearchDocs(content, locale));
  // Round-trip through JSON exactly like the browser does.
  return MiniSearch.loadJSON<SearchDoc>(JSON.stringify(index), searchOptions);
}

const fr = buildIndex("fr");
const en = buildIndex("en");
const first = (q: string, opts?: Parameters<typeof searchIndex>[2], index = fr) => flatten(searchIndex(index, q, opts))[0]?.id;

describe("golden queries", () => {
  it.each([
    ["thl", "m:acad-thl"],
    ["THL", "m:acad-thl"],
    ["sysexp1", "m:acad-se1"],
    ["sys exp 1", "m:acad-se1"],
    ["SYS.EXP1", "m:acad-se1"],
    ["algo2", "m:l1-algo2"],
    ["meta", "m:sii-metaheuristiques"],
    ["metaheuristiques", "m:sii-metaheuristiques"],
    ["acad", "t:licence-acad"],
    ["sfsd", "m:ing-sfsd"],
  ])("%s → %s", (query, expected) => {
    expect(first(query)).toBe(expected);
  });

  it("is accent-insensitive and typo-tolerant", () => {
    expect(flatten(searchIndex(fr, "theorie des langages")).map((h) => h.id)).toContain("m:acad-thl");
    expect(flatten(searchIndex(fr, "thorie langages")).map((h) => h.id)).toContain("m:acad-thl");
    expect(flatten(searchIndex(fr, "cryptographie")).map((h) => h.id)).toContain("m:ssi-crypto");
  });

  it("finds French modules from English words and vice versa", () => {
    expect(flatten(searchIndex(fr, "databases")).some((h) => h.id.startsWith("m:") && /bd|bdd/.test(h.id))).toBe(true);
    expect(flatten(searchIndex(en, "bases de donnees")).some((h) => h.id.startsWith("m:"))).toBe(true);
  });

  it("boosts the student's own track", () => {
    expect(first("thl", { myTracks: ["ing-tc"] })).toBe("m:ing-thl");
    expect(first("algo1", { myTracks: ["licence-acad"] })).toBe("m:l1-algo1");
  });

  it("ranks earlier cycles first on a code prefix and merges same-name modules", () => {
    const hits = flatten(searchIndex(fr, "algo")).filter((h) => h.kind === "module");
    expect(hits[0]?.context).toMatch(/^L/);
    const ids = hits.map((h) => `${h.codeCompact}|${h.name}`);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("falls back to OR for long, partly wrong queries", () => {
    expect(flatten(searchIndex(fr, "compilation zzzzqqq")).length).toBeGreaterThan(0);
  });

  it("groups and caps results", () => {
    const groups = searchIndex(fr, "a");
    expect(groups.module.length).toBeLessThanOrEqual(8);
    expect(groups.track.length).toBeLessThanOrEqual(3);
    expect(groups.resource.length).toBeLessThanOrEqual(6);
  });

  it("returns nothing for an empty query", () => {
    expect(flatten(searchIndex(fr, "   "))).toEqual([]);
  });

  it("finds resources by title", () => {
    expect(flatten(searchIndex(fr, "drive complet")).some((h) => h.kind === "resource")).toBe(true);
  });

  it("keeps the serialized index small", () => {
    const index = new MiniSearch<SearchDoc>(searchOptions);
    index.addAll(buildSearchDocs(content, "fr"));
    expect(gzipSync(JSON.stringify(index)).length).toBeLessThan(100_000);
  });
});
