// Build-time content queries for pages and route handlers.
import "server-only";
import { loadContent } from "./load.ts";
import type { Content, FacultyContent, Module, ResolvedTrack, ResolvedYear } from "./model.ts";
import type { Resource, YearId } from "./schemas.ts";
import { locales } from "./schemas.ts";

let cache: Content | undefined;

/** Parsed once per build worker. USE_FIXTURES=1 swaps in fixture resources (never in production deploys). */
export function getContent(): Content {
  cache ??= loadContent({ fixtures: process.env.USE_FIXTURES === "1" });
  return cache;
}

function faculty(facultyId: string): FacultyContent {
  const f = getContent().byFaculty.get(facultyId);
  if (!f) throw new Error(`Unknown faculty "${facultyId}"`);
  return f;
}

export const getFaculties = () => getContent().faculties.filter((f) => getContent().byFaculty.has(f.id));
export const getFaculty = (facultyId: string) => faculty(facultyId).faculty;

export function getTracks(facultyId: string, { includeArchived = true } = {}): ResolvedTrack[] {
  const f = faculty(facultyId);
  return f.faculty.programs
    .flatMap((p) => p.trackOrder.map((id) => f.tracks.get(id)))
    .filter((t): t is ResolvedTrack => !!t && (includeArchived || t.status === "active"));
}

export const getTrack = (facultyId: string, trackId: string) => faculty(facultyId).tracks.get(trackId);
export const getModule = (facultyId: string, moduleId: string): Module | undefined => faculty(facultyId).modules.get(moduleId);

export const getResourceCount = (facultyId: string, moduleId: string) => faculty(facultyId).resourcesByModule.get(moduleId)?.length ?? 0;

const byYearThenTitle = (a: Resource, b: Resource) =>
  (b.academicYear ?? "").localeCompare(a.academicYear ?? "") || a.title.localeCompare(b.title, "fr");

// Most useful first when years tie: exams and solutions before lecture material. docs/09-ux-flows.md §3.
const typeOrder = ["examens", "corriges", "beskri", "td", "tp", "cours", "resumes", "projets", "livres", "autre"] as const;
const typeRank = (r: Resource) => Math.min(...r.types.map((t) => typeOrder.indexOf(t)));
const byYearThenTypeThenTitle = (a: Resource, b: Resource) =>
  (b.academicYear ?? "").localeCompare(a.academicYear ?? "") || typeRank(a) - typeRank(b) || a.title.localeCompare(b.title, "fr");

export function getModuleResources(facultyId: string, moduleId: string): Resource[] {
  return [...(faculty(facultyId).resourcesByModule.get(moduleId) ?? [])].sort(byYearThenTypeThenTitle);
}

export type TrackYearView = {
  track: ResolvedTrack;
  year: ResolvedYear;
  semesters: { id: ResolvedYear["semesters"][number]["id"]; modules: Module[] }[];
  /** Whole-year collections of this track, plus those of the track the year is inherited from. */
  collections: Resource[];
};

export function getTrackYear(facultyId: string, trackId: string, yearId: YearId): TrackYearView | undefined {
  const f = faculty(facultyId);
  const track = f.tracks.get(trackId);
  const year = track?.years.find((y) => y.id === yearId);
  if (!track || !year) return undefined;
  const owners = [track.id, ...(year.inheritedFrom ? [year.inheritedFrom] : [])];
  const collections = owners
    .flatMap((id) => f.collectionsByTrack.get(id) ?? [])
    .filter((r) => r.target.kind === "collection" && (!r.target.year || r.target.year === yearId))
    .sort(byYearThenTitle);
  return {
    track,
    year,
    semesters: year.semesters.map((s) => ({ id: s.id, modules: s.moduleIds.flatMap((id) => f.modules.get(id) ?? []) })),
    collections,
  };
}

export function getTrackCollections(facultyId: string, trackId: string): Resource[] {
  return (faculty(facultyId).collectionsByTrack.get(trackId) ?? []).filter((r) => r.target.kind === "collection" && !r.target.year).sort(byYearThenTitle);
}

// ---------- generateStaticParams helpers ----------

export const staticParams = {
  locales: () => locales.map((locale) => ({ locale })),
  faculties: () => getFaculties().map((f) => ({ faculty: f.id })),
  tracks: () => getFaculties().flatMap((f) => getTracks(f.id).map((t) => ({ faculty: f.id, track: t.id }))),
  trackYears: () =>
    getFaculties().flatMap((f) => getTracks(f.id).flatMap((t) => t.years.filter((y) => !y.inheritedFrom).map((y) => ({ faculty: f.id, track: t.id, year: y.id })))),
  modules: () => getFaculties().flatMap((f) => [...faculty(f.id).modules.keys()].map((module) => ({ faculty: f.id, module }))),
};

// ---------- Home proof (UX audit: first visit shows size and freshness) ----------

const DAY = 86_400_000;

export type CatalogStats = {
  resources: number;
  /** Modules with at least one drive. */
  modules: number;
  /** Modules that received drives in the 7 days before the newest addition, most new drives first. */
  newThisWeek: { moduleId: string; count: number }[];
};

export function getCatalogStats(facultyId: string, limit = 6): CatalogStats {
  const f = faculty(facultyId);
  const newest = Math.max(0, ...f.resources.map((r) => Date.parse(r.addedAt)));
  const recent = new Map<string, number>();
  for (const r of f.resources)
    if (r.target.kind === "module" && newest - Date.parse(r.addedAt) < 7 * DAY) recent.set(r.target.moduleId, (recent.get(r.target.moduleId) ?? 0) + 1);
  return {
    resources: f.resources.length,
    modules: [...f.resourcesByModule.values()].filter((list) => list.length > 0).length,
    newThisWeek: [...recent].map(([moduleId, count]) => ({ moduleId, count })).sort((a, b) => b.count - a.count || a.moduleId.localeCompare(b.moduleId)).slice(0, limit),
  };
}
