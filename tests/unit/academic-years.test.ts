import { describe, expect, it } from "vitest";
import { buildFacultyContent } from "@/lib/content/model";
import { currentAcademicYear, Track } from "@/lib/content/schemas";

const faculty = {
  id: "informatique",
  name: { fr: "Informatique" },
  departments: [],
  programs: [{ id: "ingenieur" as const, name: { fr: "Ingénieur" }, trackOrder: ["ing-x", "ing-y"] }],
  links: [],
};
const track = (over: Record<string, unknown>) =>
  Track.parse({
    id: "ing-x",
    program: "ingenieur",
    code: "X",
    name: { fr: "X" },
    years: [
      {
        id: "ing3",
        from: "2024-2025",
        semesters: [
          {
            id: "s5",
            modules: [
              { id: "x-old", code: "OLD", name: { fr: "Ancien" }, until: "2024-2025", replacedBy: "x-new" },
              { id: "x-new", code: "NEW", name: { fr: "Nouveau" }, from: "2025-2026", formerNames: [{ name: { fr: "Nouveau v1" }, until: "2025-2026" }] },
            ],
          },
        ],
      },
    ],
    ...over,
  });

describe("academic years", () => {
  it("names the running academic year, switching in September", () => {
    expect(currentAcademicYear(new Date("2026-08-31"))).toBe("2025-2026");
    expect(currentAcademicYear(new Date("2026-09-01"))).toBe("2026-2027");
  });

  it("treats modules and tracks whose last year is past as archived, keeping their history", () => {
    const { content, issues } = buildFacultyContent(faculty, [track({}), track({ id: "ing-y", until: "2023-2024", replacedBy: "ing-x", years: [] })], [], [], "2026-2027");
    expect(issues).toEqual([]);
    expect(content.modules.get("x-old")).toMatchObject({ status: "archived", until: "2024-2025", replacedBy: "x-new" });
    expect(content.modules.get("x-new")).toMatchObject({ status: "active", from: "2025-2026" });
    expect(content.tracks.get("ing-y")).toMatchObject({ status: "archived", until: "2023-2024", replacedBy: "ing-x" });
    expect(content.tracks.get("ing-x")?.years[0]?.from).toBe("2024-2025");
  });

  it("keeps a module active during its last year", () => {
    const { content } = buildFacultyContent(faculty, [track({}), track({ id: "ing-y", years: [] })], [], [], "2024-2025");
    expect(content.modules.get("x-old")?.status).toBe("active");
  });

  it("rejects unknown replacements and reversed year ranges", () => {
    const { issues } = buildFacultyContent(faculty, [track({ replacedBy: "ghost" }), track({ id: "ing-y", years: [] })], [], [], "2026-2027");
    expect(issues).toEqual(['[informatique] track ing-x: replacedBy unknown track "ghost"']);
    expect(Track.safeParse({ id: "t", program: "ingenieur", code: "T", name: { fr: "T" }, from: "2025-2026", until: "2024-2025", years: [] }).success).toBe(false);
  });
});
