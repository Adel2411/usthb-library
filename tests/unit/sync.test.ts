import { describe, expect, it } from "vitest";
import { parseCsv, parseCsvObjects } from "@/lib/csv";
import { loadContent } from "@/lib/content/load";
import { trackLabel } from "@/features/catalog/labels";
import { parseSheetDate, rowsToResources as sync, type SheetRow } from "@/lib/content/sync";

const rowsToResources = (rows: SheetRow[], f: NonNullable<typeof faculty>, today: string) => sync(rows, f, today, { trackLabel });

const faculty = loadContent().byFaculty.get("informatique");
if (!faculty) throw new Error("no faculty");
const ID = "1PymXHAloQy_5D8qfVw7EpI4HWFYIDJ76";

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, commas, newlines and CRLF", () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi""\nthere"\r\n')).toEqual([["a", "b"], ["x, y", 'say "hi"\nthere']]);
  });
  it("maps rows to objects by header and skips blank lines", () => {
    expect(parseCsvObjects("Status,URL\napproved,u1\n,\n")).toEqual([{ status: "approved", url: "u1" }]);
  });
});

describe("parseSheetDate", () => {
  it.each([["2026-11-02", "2026-11-02"], ["2/11/2026 14:03:00", "2026-11-02"], ["", "2026-01-01"]])("%s → %s", (input, out) => {
    expect(parseSheetDate(input, "2026-01-01")).toBe(out);
  });
});

const row = (over: SheetRow): SheetRow => ({
  status: "approved", url: `https://drive.google.com/drive/folders/${ID}?usp=sharing`, title: "  TD   corrigés ", form_module_id: "acad-thl",
  types: "Tutorials (TD), Solutions", academic_year: "2024-2025", languages: "French", contributor: "Club Algo", approved_at: "2026-11-02", ...over,
});

describe("rowsToResources", () => {
  it("publishes approved rows with normalized URL, types and metadata", () => {
    const { resources, rejected } = rowsToResources([row({})], faculty, "2026-11-28");
    expect(rejected).toEqual([]);
    expect(resources[0]).toMatchObject({
      target: { kind: "module", moduleId: "acad-thl" }, title: "TD corrigés", url: `https://drive.google.com/drive/folders/${ID}`,
      types: ["td", "corriges"], academicYear: "2024-2025", contributor: "Club Algo", addedAt: "2026-11-02", status: "active",
    });
  });

  it("ignores pending, rejected and archived rows silently", () => {
    const { resources, rejected } = rowsToResources([row({ status: "" }), row({ status: "rejected" }), row({ status: "archived" })], faculty, "2026-11-28");
    expect(resources).toEqual([]);
    expect(rejected).toEqual([]);
  });

  it("rejects bad links, unknown modules and missing targets with row numbers", () => {
    const { rejected } = rowsToResources(
      [row({ url: "https://evil.com/x" }), row({ form_module_id: "ghost" }), row({ form_module_id: "", collection_track: "" })],
      faculty,
      "2026-11-28",
    );
    expect(rejected).toEqual([
      { row: 2, reason: "not a Google Drive/Docs link" },
      { row: 3, reason: 'unknown module_id "ghost"' },
      { row: 4, reason: "no module: fill module_id (or collection_track for a whole-year drive)" },
    ]);
  });

  it("supports whole-year collections and moderator overrides", () => {
    const { resources } = rowsToResources([row({ form_module_id: "", collection_track: "licence-acad", collection_year: "L2", title_final: "Drive L2 ACAD", types_final: "cours,examens" })], faculty, "2026-11-28");
    expect(resources[0]).toMatchObject({ target: { kind: "collection", trackId: "licence-acad", year: "l2" }, title: "Drive L2 ACAD", types: ["cours", "examens"] });
  });

  it("drops contact details from the public credit", () => {
    const { resources } = rowsToResources([row({ contributor: "me@mail.com" })], faculty, "2026-11-28");
    expect(resources[0]?.contributor).toBeUndefined();
  });

  it("deduplicates the same folder on the same module", () => {
    const { resources } = rowsToResources([row({ contributor: "A" }), row({ url: `https://drive.google.com/drive/u/0/folders/${ID}`, contributor: "B", approved_at: "2026-11-10" })], faculty, "2026-11-28");
    expect(resources).toHaveLength(1);
    expect(resources[0]?.contributor).toBe("A, B");
  });

  it("marks reported rows", () => {
    expect(rowsToResources([row({ status: "Reported" })], faculty, "2026-11-28").resources[0]?.status).toBe("reported");
  });

  it("lets the moderator's module_id override the contributor's", () => {
    const { resources } = rowsToResources([row({ form_module_id: "acad-thl", module_id: "ing-thl" })], faculty, "2026-11-28");
    expect(resources[0]?.target).toEqual({ kind: "module", moduleId: "ing-thl" });
  });

  it("maps a whole-year drive from the form answers alone", () => {
    const { resources, rejected } = rowsToResources(
      [row({ form_module_id: "", form_scope: "A whole year or track", form_track: "L2–L3 ISIL", form_year: "L3", form_semester: "Whole year" })],
      faculty,
      "2026-11-28",
    );
    expect(rejected).toEqual([]);
    expect(resources[0]?.target).toEqual({ kind: "collection", trackId: "licence-isil", year: "l3" });
  });
});
