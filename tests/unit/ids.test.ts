import { describe, expect, it } from "vitest";
import { dedupeResources, resourceId, sortResources } from "@/lib/content/ids";
import type { Resource } from "@/lib/content/schemas";

const mod = { kind: "module", moduleId: "acad-thl" } as const;

function res(over: Partial<Resource>): Resource {
  return {
    id: resourceId("informatique", "1AAAAAAAAAAAAAAAAAA", mod),
    faculty: "informatique",
    target: mod,
    title: "TD",
    url: "https://drive.google.com/drive/folders/1AAAAAAAAAAAAAAAAAA",
    driveId: "1AAAAAAAAAAAAAAAAAA",
    driveType: "folder",
    types: ["td"],
    languages: ["fr"],
    addedAt: "2026-01-10",
    status: "active",
    ...over,
  };
}

describe("resourceId", () => {
  it("is deterministic and well-formed", () => {
    const a = resourceId("informatique", "1AAAAAAAAAAAAAAAAAA", mod);
    expect(a).toMatch(/^res_[a-z2-7]{10}$/);
    expect(resourceId("informatique", "1AAAAAAAAAAAAAAAAAA", mod)).toBe(a);
  });

  it("differs per target", () => {
    const a = resourceId("informatique", "1AAAAAAAAAAAAAAAAAA", mod);
    const b = resourceId("informatique", "1AAAAAAAAAAAAAAAAAA", { kind: "collection", trackId: "licence-acad", year: "l2" });
    expect(a).not.toBe(b);
  });
});

describe("dedupeResources", () => {
  it("keeps the earliest entry and merges contributors and types", () => {
    const merged = dedupeResources([
      res({ addedAt: "2026-02-01", contributor: "Club Algo", types: ["examens"] }),
      res({ addedAt: "2026-01-10", contributor: "Lina", types: ["td"] }),
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ addedAt: "2026-01-10", contributor: "Lina, Club Algo", types: ["td", "examens"] });
  });
});

describe("sortResources", () => {
  it("orders newest academic year first within a target", () => {
    const old = res({ id: "res_aaaaaaaaaa", academicYear: "2022-2023" });
    const recent = res({ id: "res_bbbbbbbbbb", academicYear: "2025-2026" });
    expect(sortResources([old, recent]).map((r) => r.id)).toEqual(["res_bbbbbbbbbb", "res_aaaaaaaaaa"]);
  });
});
