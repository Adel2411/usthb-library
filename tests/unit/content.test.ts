import { describe, expect, it } from "vitest";
import { buildCatalog, buildModulesCsv } from "@/lib/content/catalog";
import { loadContent } from "@/lib/content/load";
import { buildFacultyContent } from "@/lib/content/model";
import { Faculty, Track, type Resource } from "@/lib/content/schemas";

describe("repository content", () => {
  const content = loadContent();
  const info = content.byFaculty.get("informatique");

  it("loads the computer science faculty with every track", () => {
    expect(info).toBeDefined();
    expect([...(info?.tracks.keys() ?? [])].sort()).toEqual(
      [
        "ing-ia", "ing-sec", "ing-soft", "ing-tc",
        "licence-acad", "licence-gtr", "licence-isil", "licence-l1", "licence-sigl",
        "master-bigdata", "master-bioinfo", "master-hpc", "master-il", "master-iv",
        "master-mind", "master-rsd", "master-sii", "master-ssi",
      ].sort(),
    );
  });

  it("resolves inherited years (ACAD L1 comes from the common year)", () => {
    const acad = info?.tracks.get("licence-acad");
    expect(acad?.years.map((y) => [y.id, y.inheritedFrom])).toEqual([["l1", "licence-l1"], ["l2", undefined], ["l3", undefined]]);
    expect(acad?.years[0]?.semesters[0]?.moduleIds).toContain("l1-algo1");
  });

  it("gives every active track at least one year and every module a slot", () => {
    for (const t of info?.tracks.values() ?? []) if (t.status === "active") expect(t.years.length, t.id).toBeGreaterThan(0);
    for (const m of info?.modules.values() ?? []) expect(m.slots.length, m.id).toBeGreaterThan(0);
  });

  it("loads fixture resources", () => {
    const withFixtures = loadContent({ fixtures: true }).byFaculty.get("informatique");
    expect(withFixtures?.resourcesByModule.get("acad-thl")?.length).toBe(3);
    expect(withFixtures?.collectionsByTrack.get("licence-acad")?.length).toBe(1);
  });

  it("builds a compact catalog and the moderators' module CSV", () => {
    const catalog = buildCatalog(content, "2026-01-01T00:00:00.000Z");
    expect(catalog.modules["acad-thl"]).toEqual({ f: "informatique", c: "THL", n: { fr: "Théorie des langages", en: "Formal Language Theory" } });
    expect(catalog.tracks.find((t) => t.id === "licence-acad")?.y[0]).toMatchObject({ id: "l1", from: "licence-l1" });
    const csv = buildModulesCsv(content).trim().split("\n");
    expect(csv[0]).toBe("module_id,code,name_fr,faculty,track_id,year,semester,label");
    // Archived modules are left out: moderators only pick current ones.
    expect(csv.length - 1).toBe([...(info?.modules.values() ?? [])].filter((m) => m.status === "active").length);
  });
});

// ---------- integrity rules on synthetic data ----------

const faculty = Faculty.parse({
  id: "test",
  name: { fr: "Test" },
  departments: [],
  programs: [{ id: "licence", name: { fr: "Licence" }, trackOrder: ["l-a", "l-b"] }],
});

const track = (data: object) => Track.parse({ program: "licence", code: "X", name: { fr: "X" }, ...data });
const a = track({ id: "l-a", years: [{ id: "l1", semesters: [{ id: "s1", modules: [{ id: "m-1", code: "M1", name: { fr: "M1" } }] }] }] });

describe("buildFacultyContent integrity", () => {
  it("accepts a valid graph", () => {
    const b = track({ id: "l-b", inherits: [{ year: "l1", from: "l-a" }], years: [{ id: "l2", semesters: [{ id: "s3", modules: [{ ref: "m-1" }] }] }] });
    const { issues, content } = buildFacultyContent(faculty, [a, b], []);
    expect(issues).toEqual([]);
    expect(content.modules.get("m-1")?.slots).toHaveLength(2);
  });

  it.each([
    ["unknown ref", [a, track({ id: "l-b", years: [{ id: "l2", semesters: [{ id: "s3", modules: [{ ref: "nope" }] }] }] })], /unknown module ref "nope"/],
    ["duplicate module id", [a, track({ id: "l-b", years: [{ id: "l2", semesters: [{ id: "s3", modules: [{ id: "m-1", code: "D", name: { fr: "D" } }] }] }] })], /duplicate module id "m-1"/],
    ["inherit from unknown track", [a, track({ id: "l-b", inherits: [{ year: "l1", from: "ghost" }], years: [] })], /unknown track "ghost"/],
    ["inherit an undefined year", [a, track({ id: "l-b", inherits: [{ year: "l3", from: "l-a" }], years: [] })], /does not define year l3/],
    ["track missing from trackOrder", [a, track({ id: "l-b", years: [] }), track({ id: "l-c", years: [] })], /l-c.*missing from its program trackOrder/],
  ])("rejects %s", (_name, tracks, message) => {
    const { issues } = buildFacultyContent(faculty, tracks as never, []);
    expect(issues.join("\n")).toMatch(message);
  });

  it("rejects resources targeting unknown modules", () => {
    const r = { id: "res_aaaaaaaaaa", faculty: "test", target: { kind: "module", moduleId: "ghost" } } as Resource;
    expect(buildFacultyContent(faculty, [a, track({ id: "l-b", years: [] })], [r]).issues.join()).toMatch(/unknown module "ghost"/);
  });
});

describe("Track schema", () => {
  it("rejects a semester outside its year and a year outside the program", () => {
    const bad = Track.safeParse({ id: "x", program: "licence", code: "X", name: { fr: "X" }, years: [{ id: "m1", semesters: [] }, { id: "l2", semesters: [{ id: "s1", modules: [] }] }] });
    expect(bad.success).toBe(false);
    const messages = bad.error?.issues.map((i) => i.message).join("\n");
    expect(messages).toMatch(/year "m1" is not part of program "licence"/);
    expect(messages).toMatch(/semester "s1" does not belong to year "l2"/);
  });
});

describe("loadContent errors", async () => {
  const { mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");

  it("reports every broken file instead of stopping at the first", () => {
    const root = mkdtempSync(join(tmpdir(), "ul-content-"));
    const dir = join(root, "content", "faculties", "x", "tracks");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(root, "content", "faculties.yaml"), "- { id: x, name: { fr: X }, short: { fr: X } }\n");
    writeFileSync(join(root, "content", "faculties", "x", "faculty.yaml"), "id: x\nname: { fr: X }\ndepartments: []\nprograms: [{ id: licence, name: { fr: L }, trackOrder: [t-a] }]\n");
    writeFileSync(join(dir, "t-a.yaml"), "id: t-b\nprogram: licence\ncode: A\nname: { fr: A }\nyears: []\n");
    writeFileSync(join(dir, "bad.yaml"), "id: [unclosed\n");
    let message = "";
    try {
      loadContent({ root });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/content\/faculties\/x\/tracks\/bad\.yaml: /);
    expect(message).toMatch(/t-a\.yaml: id "t-b" does not match file name/);
    expect(message).toMatch(/content\/resources\/x\.json: missing/);
  });
});
