import { beforeAll, describe, expect, it, vi } from "vitest";

type Queries = typeof import("@/lib/content/queries");
let q: Queries;

beforeAll(async () => {
  vi.stubEnv("USE_FIXTURES", "1");
  q = await import("@/lib/content/queries");
});

describe("content queries", () => {
  it("lists tracks in program order and can hide archived ones", () => {
    const all = q.getTracks("informatique").map((t) => t.id);
    expect(all.slice(0, 3)).toEqual(["licence-l1", "licence-acad", "licence-isil"]);
    expect(q.getTracks("informatique", { includeArchived: false }).map((t) => t.id)).not.toContain("licence-gtr");
  });

  it("returns a track-year view with semesters, modules and collections", () => {
    const view = q.getTrackYear("informatique", "licence-acad", "l2");
    expect(view?.semesters.map((s) => s.id)).toEqual(["s3", "s4"]);
    expect(view?.semesters[1]?.modules.map((m) => m.id)).toContain("acad-thl");
    expect(view?.collections.map((r) => r.title)).toEqual(["Drive complet L2 ACAD"]);
    expect(q.getTrackYear("informatique", "licence-acad", "m1")).toBeUndefined();
  });

  it("includes collections of the source track for inherited years", () => {
    const view = q.getTrackYear("informatique", "licence-acad", "l1");
    expect(view?.year.inheritedFrom).toBe("licence-l1");
    expect(view?.collections.map((r) => r.title)).toEqual(["Drive L1 Informatique"]);
  });

  it("sorts module resources newest academic year first", () => {
    expect(q.getModuleResources("informatique", "acad-thl").map((r) => r.academicYear)).toEqual(["2024-2025", "2023-2024", "2022-2023"]);
    expect(q.getModuleResources("informatique", "acad-anglais1")).toEqual([]);
  });

  it("exposes track-wide collections and modules", () => {
    expect(q.getTrackCollections("informatique", "licence-isil").map((r) => r.title)).toEqual(["Drive ISIL (L2 + L3)"]);
    expect(q.getModule("informatique", "acad-thl")?.code).toBe("THL");
    expect(q.getFaculty("informatique").id).toBe("informatique");
    expect(() => q.getFaculty("nope")).toThrow(/Unknown faculty/);
  });

  it("produces static params only for owned years and existing modules", () => {
    expect(q.staticParams.locales()).toEqual([{ locale: "fr" }, { locale: "en" }]);
    const years = q.staticParams.trackYears();
    expect(years).toContainEqual({ faculty: "informatique", track: "licence-acad", year: "l2" });
    expect(years).not.toContainEqual({ faculty: "informatique", track: "licence-acad", year: "l1" });
    expect(q.staticParams.modules()).toHaveLength(q.getContent().byFaculty.get("informatique")?.modules.size ?? -1);
    expect(q.staticParams.tracks()).toHaveLength(18);
    expect(q.staticParams.faculties()).toEqual([{ faculty: "informatique" }]);
  });
});

describe("page coverage", () => {
  it("builds one page per track, owned year and module", () => {
    const content = q.getContent().byFaculty.get("informatique");
    const ownedYears = [...(content?.tracks.values() ?? [])].flatMap((t) => t.years.filter((y) => !y.inheritedFrom));
    expect(q.staticParams.trackYears()).toHaveLength(ownedYears.length);
    expect(q.staticParams.modules()).toHaveLength(content?.modules.size ?? -1);
  });

  it("sorts resources of the same year by usefulness (exams first)", () => {
    const types = q.getModuleResources("informatique", "l1-algo1").map((r) => r.types[0]);
    expect(types[0]).toBe("cours"); // 2025-2026 comes before 2024-2025 exams
    expect(q.getModuleResources("informatique", "l1-algo1")[1]?.types).toContain("examens");
  });

  it("counts drives and modules for the home proof line", () => {
    const stats = q.getCatalogStats("informatique");
    expect(stats.resources).toBeGreaterThan(0);
    expect(stats.modules).toBeGreaterThan(0);
    expect(stats.newThisWeek.length).toBeLessThanOrEqual(6);
  });
});
