// Maps published Sheet rows to validated resources. Pure; used by scripts/sync-resources.ts.
// Column contract and rules: docs/05-contribution-pipeline.md §4–5.
import { CONTACT } from "../contact.ts";
import { normalizeDriveUrl } from "../drive.ts";
import { dedupeResources, resourceId, sortResources } from "./ids.ts";
import type { FacultyContent } from "./model.ts";
import { Resource, ResourceType, SemesterId, YearId, type ResourceTarget } from "./schemas.ts";

// Published tab headers = Form A question titles (values are IDs sent by the site) plus moderator columns
// (*_final, status, approved_at) that win when filled.
export const SHEET_COLUMNS = [
  "status", "url", "title", "title_final", "types", "types_final", "academic_year", "languages",
  "scope", "module_id", "module_id_final", "track", "year", "semester", "contributor", "approved_at",
] as const;
export type SheetRow = Partial<Record<(typeof SHEET_COLUMNS)[number], string>>;
export type Rejected = { row: number; reason: string };

const clean = (s: string | undefined, max: number) =>
  (s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);


/** Sheets dates come as "2026-11-02", "02/11/2026" or "2/11/2026 14:03:00". */
export function parseSheetDate(value: string | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  const iso = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]?.padStart(2, "0")}-${dmy[1]?.padStart(2, "0")}`;
  return fallback;
}

const ids = (value: string | undefined) => (value ?? "").split(/[,;]/).map((v) => v.trim().toLowerCase()).filter(Boolean);

function parseTypes(row: SheetRow): ResourceType[] {
  const valid = (list: string[]) => [...new Set(list.filter((t): t is ResourceType => ResourceType.safeParse(t).success))];
  const final = valid(ids(row.types_final));
  return final.length ? final : valid(ids(row.types));
}

function parseLanguages(row: SheetRow): ("fr" | "en")[] {
  const langs = ids(row.languages).filter((l): l is "fr" | "en" => l === "fr" || l === "en");
  return langs.length ? [...new Set(langs)] : ["fr"];
}

export function rowsToResources(rows: SheetRow[], faculty: FacultyContent, today: string): { resources: Resource[]; rejected: Rejected[] } {
  const rejected: Rejected[] = [];
  const accepted: Resource[] = [];

  rows.forEach((row, i) => {
    const n = i + 2; // spreadsheet row number (header is row 1)
    const reject = (reason: string) => rejected.push({ row: n, reason });
    const status = (row.status ?? "").toLowerCase();
    if (status !== "approved" && status !== "reported") return; // pending/rejected/archived never publish

    const link = normalizeDriveUrl(row.url ?? "");
    if (!link) return reject("not a Google Drive/Docs link");

    let target: ResourceTarget;
    // Moderator override first, then the contributor's answers.
    const moduleId = (row.module_id_final || row.module_id || "").trim().toLowerCase();
    const trackId = (row.scope ?? "").trim() === "collection" ? (row.track ?? "").trim().toLowerCase() : "";
    if (moduleId) {
      if (!faculty.modules.has(moduleId)) return reject(`unknown module_id "${moduleId}"`);
      target = { kind: "module", moduleId };
    } else if (trackId) {
      const track = faculty.tracks.get(trackId);
      if (!track) return reject(`unknown track "${trackId}"`);
      const year = YearId.safeParse((row.year ?? "").trim().toLowerCase());
      const semester = SemesterId.safeParse((row.semester ?? "").trim().toLowerCase());
      if (year.success && !track.years.some((y) => y.id === year.data)) return reject(`track "${trackId}" has no year ${year.data}`);
      target = { kind: "collection", trackId, ...(year.success ? { year: year.data } : {}), ...(semester.success ? { semester: semester.data } : {}) };
    } else return reject("no module: fill module_id_final");

    const contributor = clean(row.contributor, 60);
    const academicYear = clean(row.academic_year, 9);
    const candidate = {
      id: resourceId(faculty.faculty.id, link.driveId, target),
      faculty: faculty.faculty.id,
      target,
      title: clean(row.title_final || row.title, 120),
      url: link.url,
      driveId: link.driveId,
      driveType: link.driveType,
      ...(/^20\d{2}-20\d{2}$/.test(academicYear) ? { academicYear } : {}),
      types: parseTypes(row),
      languages: parseLanguages(row),
      ...(contributor && !CONTACT.test(contributor) ? { contributor } : {}),
      addedAt: parseSheetDate(row.approved_at, today),
      status: status === "reported" ? "reported" : "active",
    };
    const parsed = Resource.safeParse(candidate);
    if (!parsed.success) return reject(parsed.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join("; "));
    accepted.push(parsed.data);
  });

  return { resources: sortResources(dedupeResources(accepted)), rejected };
}
