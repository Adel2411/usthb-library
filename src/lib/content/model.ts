// Builds the resolved, cross-checked content graph from parsed files. Pure (no I/O).
// Integrity rules: docs/04-data-model.md §3.4.
import type { ContributedModule, Faculty, FacultyRegistry, ModuleDef, Resource, SemesterId, Track, YearId } from "./schemas.ts";
import { currentAcademicYear, programYears, yearSemesters, type AcademicYear } from "./schemas.ts";
import type { z } from "zod";

export type Slot = { trackId: string; yearId: YearId; semesterId: SemesterId };
export type Module = ModuleDef & { slots: Slot[] };
export type ResolvedSemester = { id: SemesterId; moduleIds: string[] };
export type ResolvedYear = { id: YearId; inheritedFrom?: string; from?: AcademicYear; until?: AcademicYear; semesters: ResolvedSemester[] };
export type ResolvedTrack = Omit<Track, "years" | "inherits"> & { years: ResolvedYear[] };

export type FacultyContent = {
  faculty: Faculty;
  tracks: Map<string, ResolvedTrack>;
  modules: Map<string, Module>;
  resources: Resource[];
  resourcesByModule: Map<string, Resource[]>;
  /** Collection (whole track / year) resources keyed by track id. */
  collectionsByTrack: Map<string, Resource[]>;
};

export type Content = {
  faculties: z.infer<typeof FacultyRegistry>;
  byFaculty: Map<string, FacultyContent>;
};

export class ContentError extends Error {
  readonly issues: string[];
  constructor(issues: string[]) {
    super(`Invalid content:\n${issues.map((i) => `  - ${i}`).join("\n")}`);
    this.name = "ContentError";
    this.issues = issues;
  }
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Where a module can be added: the track's own year (not inherited) and a semester of that year. */
export function contributionSlotError(track: Pick<Track, "program" | "inherits"> | undefined, year: YearId, semester: SemesterId): string | null {
  if (!track) return "unknown track";
  if (!(programYears[track.program] as readonly string[]).includes(year)) return `year ${year} is not part of the ${track.program} programme`;
  const inherited = track.inherits.find((i) => i.year === year);
  if (inherited) return `year ${year} is shared with track ${inherited.from}: use that track`;
  if (!(yearSemesters[year] as readonly string[]).includes(semester)) return `semester ${semester} is not in year ${year}`;
  return null;
}

/** Adds contributed modules to their track/year/semester (creating the year or semester when missing). YAML ids win. */
function withContributed(rawTracks: Track[], contributed: ContributedModule[], at: (where: string, msg: string) => void): Track[] {
  if (!contributed.length) return rawTracks;
  const defined = new Set(rawTracks.flatMap((t) => t.years.flatMap((y) => y.semesters.flatMap((s) => s.modules.map((m) => ("ref" in m ? m.ref : m.id))))));
  const tracks = rawTracks.map((t) => ({ ...t, years: t.years.map((y) => ({ ...y, semesters: y.semesters.map((s) => ({ ...s, modules: [...s.modules] })) })) }));
  for (const c of contributed) {
    if (defined.has(c.id)) continue;
    const track = tracks.find((t) => t.id === c.track);
    const error = contributionSlotError(track, c.year, c.semester);
    if (!track || error) {
      at(`contributed module ${c.id}`, error ?? "unknown track");
      continue;
    }
    let year = track.years.find((y) => y.id === c.year);
    if (!year) {
      year = { id: c.year, semesters: [] };
      track.years.push(year);
      const order = programYears[track.program] as readonly string[];
      track.years.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    let semester = year.semesters.find((s) => s.id === c.semester);
    if (!semester) {
      semester = { id: c.semester, modules: [] };
      year.semesters.push(semester);
      const order = yearSemesters[c.year] as readonly string[];
      year.semesters.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    semester.modules.push({ id: c.id, code: c.code, name: c.name, aliases: [], confidence: "confirmed", status: "active", formerNames: [], ...(c.from ? { from: c.from } : {}) });
    defined.add(c.id);
  }
  return tracks;
}

/**
 * Builds one faculty's content graph. `now` is the running academic year: modules and tracks whose last
 * academic year (`until`) is before it are treated as archived, so every page and the search show them as
 * older curriculum while keeping their history and resources.
 */
export function buildFacultyContent(faculty: Faculty, yamlTracks: Track[], resources: Resource[], contributed: ContributedModule[] = [], now: AcademicYear = currentAcademicYear()): { content: FacultyContent; issues: string[] } {
  const issues: string[] = [];
  const at = (where: string, msg: string) => issues.push(`[${faculty.id}] ${where}: ${msg}`);
  const rawTracks = withContributed(yamlTracks, contributed, at);

  // 1. Tracks: unique ids, every track listed exactly once in its program's trackOrder.
  const rawById = new Map<string, Track>();
  for (const t of rawTracks) {
    if (rawById.has(t.id)) at(`track ${t.id}`, "duplicate track id");
    rawById.set(t.id, t);
  }
  const ordered = faculty.programs.flatMap((p) => p.trackOrder.map((id) => ({ program: p.id, id })));
  const listed = new Set<string>();
  for (const { program, id } of ordered) {
    const t = rawById.get(id);
    if (listed.has(id)) at(`trackOrder`, `"${id}" listed twice`);
    listed.add(id);
    if (!t) at(`trackOrder`, `unknown track "${id}"`);
    else if (t.program !== program) at(`trackOrder`, `"${id}" is a ${t.program} track, listed under ${program}`);
  }
  for (const id of rawById.keys()) if (!listed.has(id)) at(`track ${id}`, "missing from its program trackOrder");

  // 2. Module definitions: globally unique ids.
  const modules = new Map<string, Module>();
  for (const t of rawTracks)
    for (const y of t.years)
      for (const s of y.semesters)
        for (const entry of s.modules) {
          if ("ref" in entry) continue;
          if (modules.has(entry.id)) at(`track ${t.id}`, `duplicate module id "${entry.id}"`);
          else modules.set(entry.id, { ...entry, ...(entry.until && entry.until < now ? { status: "archived" as const } : {}), slots: [] });
        }

  // 3. Refs resolve; record slots.
  for (const t of rawTracks)
    for (const y of t.years)
      for (const s of y.semesters)
        for (const entry of s.modules) {
          const id = "ref" in entry ? entry.ref : entry.id;
          const mod = modules.get(id);
          if (!mod) at(`track ${t.id} ${y.id} ${s.id}`, `unknown module ref "${id}"`);
          else mod.slots.push({ trackId: t.id, yearId: y.id, semesterId: s.id });
        }

  // 4. Inheritance resolves (same program, year defined by the source, no chains/cycles).
  const tracks = new Map<string, ResolvedTrack>();
  for (const t of rawTracks) {
    const own = new Map(t.years.map((y) => [y.id, y]));
    const years: ResolvedYear[] = [];
    for (const yearId of programYears[t.program]) {
      const ownYear = own.get(yearId);
      const inh = t.inherits.find((i) => i.year === yearId);
      if (ownYear) {
        years.push({ id: yearId, ...(ownYear.from ? { from: ownYear.from } : {}), ...(ownYear.until ? { until: ownYear.until } : {}), semesters: ownYear.semesters.map((s) => ({ id: s.id, moduleIds: s.modules.map((e) => ("ref" in e ? e.ref : e.id)) })) });
      } else if (inh) {
        const src = rawById.get(inh.from);
        const srcYear = src?.years.find((y) => y.id === yearId);
        if (!src) at(`track ${t.id}`, `inherits from unknown track "${inh.from}"`);
        else if (src.program !== t.program) at(`track ${t.id}`, `inherits from "${inh.from}" of another program`);
        else if (src.id === t.id) at(`track ${t.id}`, "inherits from itself");
        else if (!srcYear) at(`track ${t.id}`, `"${inh.from}" does not define year ${yearId} (inheritance cannot chain)`);
        else years.push({ id: yearId, inheritedFrom: src.id, semesters: srcYear.semesters.map((s) => ({ id: s.id, moduleIds: s.modules.map((e) => ("ref" in e ? e.ref : e.id)) })) });
      }
    }
    const retired = t.until !== undefined && t.until < now;
    tracks.set(t.id, { id: t.id, program: t.program, code: t.code, name: t.name, department: t.department, status: retired ? "archived" : t.status, mode: t.mode, ...(t.from ? { from: t.from } : {}), ...(t.until ? { until: t.until } : {}), ...(t.replacedBy ? { replacedBy: t.replacedBy } : {}), years });
  }

  // 4b. Replacements point to something that exists.
  for (const m of modules.values()) if (m.replacedBy && !modules.has(m.replacedBy)) at(`module ${m.id}`, `replacedBy unknown module "${m.replacedBy}"`);
  for (const t of tracks.values()) if (t.replacedBy && !tracks.has(t.replacedBy)) at(`track ${t.id}`, `replacedBy unknown track "${t.replacedBy}"`);

  // 5. Resources: unique ids, faculty matches, targets exist.
  const seen = new Set<string>();
  const resourcesByModule = new Map<string, Resource[]>();
  const collectionsByTrack = new Map<string, Resource[]>();
  for (const r of resources) {
    if (seen.has(r.id)) at(`resource ${r.id}`, "duplicate resource id");
    seen.add(r.id);
    if (r.faculty !== faculty.id) at(`resource ${r.id}`, `belongs to faculty "${r.faculty}"`);
    if (r.target.kind === "module") {
      if (!modules.has(r.target.moduleId)) at(`resource ${r.id}`, `unknown module "${r.target.moduleId}"`);
      push(resourcesByModule, r.target.moduleId, r);
    } else {
      const { trackId, year } = r.target;
      const track = tracks.get(trackId);
      if (!track) at(`resource ${r.id}`, `unknown track "${trackId}"`);
      else if (year && !track.years.some((y) => y.id === year)) at(`resource ${r.id}`, `track "${track.id}" has no year ${year}`);
      push(collectionsByTrack, trackId, r);
    }
  }

  return { content: { faculty, tracks, modules, resources, resourcesByModule, collectionsByTrack }, issues };
}
