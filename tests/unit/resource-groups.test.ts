import { describe, expect, it } from "vitest";
import { groupDuplicates, isBundle, matchesFilter, typesDistinguish, yearUnknownLast, type ListedResource } from "@/features/catalog/resource-groups";

const r = (id: string, title: string, extra: Partial<ListedResource> = {}): ListedResource => ({ id, title, url: `https://drive.google.com/${id}`, types: ["examens"], driveType: "folder", reported: false, ...extra });

describe("resource presentation rules", () => {
  it("merges rows with the same title and year into one row with several sources", () => {
    const groups = groupDuplicates([r("a", "EMD 2023", { academicYear: "2023-2024" }), r("b", "emd 2023 ", { academicYear: "2023-2024" }), r("c", "EMD 2023")]);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.sources.map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("labels lecture + tutorial + exam drives as bundles", () => {
    expect(isBundle(["cours", "td", "examens"])).toBe(true);
    expect(isBundle(["cours", "td"])).toBe(false);
  });

  it("shows type chips only when rows differ", () => {
    expect(typesDistinguish([{ types: ["cours", "td"] }, { types: ["td", "cours"] }])).toBe(false);
    expect(typesDistinguish([{ types: ["cours"] }, { types: ["examens"] }])).toBe(true);
  });

  it("filters exams and solutions", () => {
    expect(matchesFilter(["examens"], "exams")).toBe(true);
    expect(matchesFilter(["cours"], "solutions")).toBe(false);
    expect(matchesFilter(["cours"], "all")).toBe(true);
  });

  it("sorts unknown years last", () => {
    expect(yearUnknownLast([{ id: 1 }, { id: 2, academicYear: "2024-2025" }]).map((x) => x.id)).toEqual([2, 1]);
  });
});
