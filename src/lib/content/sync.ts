// Maps published Sheet rows to validated resources. Pure; used by scripts/sync-resources.ts.
// Column contract and rules: docs/05-contribution-pipeline.md §4–5.
import { formOptions } from "../../config/forms.ts";
import { normalizeDriveUrl } from "../drive.ts";
import { dedupeResources, resourceId, sortResources } from "./ids.ts";
import type { FacultyContent, ResolvedTrack } from "./model.ts";
import { Resource, ResourceType, SemesterId, YearId, type ResourceTarget } from "./schemas.ts";

// Published tab headers. form_* columns are the contributor's answers (module ID pre-filled by the site);
// module_id / collection_* are optional moderator overrides that win when filled.
export const SHEET_COLUMNS = [
  "status", "url", "title", "title_final",
  "form_module_id", "form_track", "form_year", "form_semester", "form_scope",
  "module_id", "collection_track", "collection_year", "collection_semester",
  "types", "types_final", "academic_year", "languages", "contributor", "approved_at",
] as const;
export type SheetRow = Partial<Record<(typeof SHEET_COLUMNS)[number], string>>;
export type Rejected = { row: number; reason: string };

const clean = (s: string | undefined, max: number) =>
  (s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

const CONTACT = /@|https?:|www\.|\d{6,}|\+?\d[\d\s.-]{7,}\d/i;

/** Sheets dates come as "2026-11-02", "02/11/2026" or "2/11/2026 14:03:00". */
export function parseSheetDate(value: string | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  const iso = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]?.padStart(2, "0")}-${dmy[1]?.padStart(2, "0")}`;
  return fallback;
}

function parseTypes(row: SheetRow): ResourceType[] {
  const final = (row.types_final ?? "").split(/[,;]/).map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (final.length) return final.filter((t): t is ResourceType => ResourceType.safeParse(t).success);
  const labels = formOptions.types as Record<string, ResourceType>;
  return (row.types ?? "").split(",").map((t) => labels[t.trim()]).filter((t): t is ResourceType => !!t);
}

function parseLanguages(row: SheetRow): ("fr" | "en")[] {
  const map = formOptions.languages as Record<string, "fr" | "en">;
  const langs = (row.languages ?? "").split(",").map((l) => map[l.trim()]).filter((l): l is "fr" | "en" => !!l);
  return langs.length ? [...new Set(langs)] : ["fr"];
}

export type SyncOptions = {
  /** Track option label used in the form (e.g. "L2–L3 ACAD"), to map form answers back to track ids. */
  trackLabel: (track: ResolvedTrack) => string;
};

export function rowsToResources(rows: SheetRow[], faculty: FacultyContent, today: string, { trackLabel }: SyncOptions): { resources: Resource[]; rejected: Rejected[] } {
  const rejected: Rejected[] = [];
  const accepted: Resource[] = [];
  const trackByLabel = new Map([...faculty.tracks.values()].map((t) => [trackLabel(t), t.id]));

  rows.forEach((row, i) => {
    const n = i + 2; // spreadsheet row number (header is row 1)
    const reject = (reason: string) => rejected.push({ row: n, reason });
    const status = (row.status ?? "").toLowerCase();
    if (status !== "approved" && status !== "reported") return; // pending/rejected/archived never publish

    const link = normalizeDriveUrl(row.url ?? "");
    if (!link) return reject("not a Google Drive/Docs link");

    let target: ResourceTarget;
    // Moderator overrides first, then the contributor's answers.
    const moduleId = (row.module_id || row.form_module_id || "").trim().toLowerCase();
    const wholeYear = (row.form_scope ?? "").trim() === formOptions.scope.collection;
    const trackId = (row.collection_track || (wholeYear ? trackByLabel.get((row.form_track ?? "").trim()) : "") || "").trim();
    const yearValue = row.collection_year || (wholeYear ? row.form_year : "") || "";
    const semesterValue = row.collection_semester || (wholeYear && row.form_semester !== formOptions.wholeYear ? row.form_semester : "") || "";
    if (moduleId) {
      if (!faculty.modules.has(moduleId)) return reject(`unknown module_id "${moduleId}"`);
      target = { kind: "module", moduleId };
    } else if (trackId) {
      const track = faculty.tracks.get(trackId);
      if (!track) return reject(`unknown collection_track "${trackId}"`);
      const year = YearId.safeParse(yearValue.trim().toLowerCase());
      const semester = SemesterId.safeParse(semesterValue.trim().toLowerCase());
      if (year.success && !track.years.some((y) => y.id === year.data)) return reject(`track "${trackId}" has no year ${year.data}`);
      target = { kind: "collection", trackId, ...(year.success ? { year: year.data } : {}), ...(semester.success ? { semester: semester.data } : {}) };
    } else return reject("no module: fill module_id (or collection_track for a whole-year drive)");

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
