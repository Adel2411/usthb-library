// Compact client-side artifacts derived from the content graph. Spec: docs/04-data-model.md §6.
import type { Content } from "./model.ts";
import { targetKey } from "./ids.ts";
import type { LocalizedText, Program, ResourceType, SemesterId, YearId } from "./schemas.ts";

export type Catalog = {
  v: 1;
  builtAt: string;
  faculties: { id: string; n: LocalizedText }[];
  tracks: {
    id: string;
    f: string;
    p: Program;
    c: string;
    n: LocalizedText;
    st?: "archived";
    y: { id: YearId; from?: string; s: { id: SemesterId; m: string[] }[] }[];
  }[];
  /** `fy`/`uy`: first and last academic year taught; `rb`: replaced by. */
  modules: Record<string, { f: string; c: string; n: LocalizedText; cf?: "inferred" | "unknown"; st?: "archived"; fy?: string; uy?: string; rb?: string }>;
  resources: {
    id: string;
    t: string;
    ti: string;
    u: string;
    dt: "folder" | "file" | "doc" | "unknown";
    ay?: string;
    ty: ResourceType[];
    co?: string;
    st?: "reported";
  }[];
};

export function buildCatalog(content: Content, builtAt = new Date().toISOString()): Catalog {
  const catalog: Catalog = { v: 1, builtAt, faculties: [], tracks: [], modules: {}, resources: [] };
  for (const [facultyId, f] of content.byFaculty) {
    catalog.faculties.push({ id: facultyId, n: f.faculty.name });
    for (const t of f.tracks.values()) {
      catalog.tracks.push({
        id: t.id,
        f: facultyId,
        p: t.program,
        c: t.code,
        n: t.name,
        ...(t.status === "archived" ? { st: "archived" as const } : {}),
        y: t.years.map((y) => ({ id: y.id, ...(y.inheritedFrom ? { from: y.inheritedFrom } : {}), s: y.semesters.map((s) => ({ id: s.id, m: s.moduleIds })) })),
      });
    }
    for (const m of f.modules.values()) {
      catalog.modules[m.id] = {
        f: facultyId,
        c: m.code,
        n: m.name,
        ...(m.confidence !== "confirmed" ? { cf: m.confidence } : {}),
        ...(m.from ? { fy: m.from } : {}),
        ...(m.until ? { uy: m.until } : {}),
        ...(m.replacedBy ? { rb: m.replacedBy } : {}),
        ...(m.status === "archived" ? { st: "archived" as const } : {}),
      };
    }
    for (const r of f.resources) {
      catalog.resources.push({
        id: r.id,
        t: targetKey(r.target),
        ti: r.title,
        u: r.url,
        dt: r.driveType,
        ty: r.types,
        ...(r.academicYear ? { ay: r.academicYear } : {}),
        ...(r.contributor ? { co: r.contributor } : {}),
        ...(r.status === "reported" ? { st: "reported" as const } : {}),
      });
    }
  }
  return catalog;
}

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

/** One row per module slot, for the moderators' Google Sheet dropdown (IMPORTDATA). */
export function buildModulesCsv(content: Content): string {
  const rows = [["module_id", "code", "name_fr", "faculty", "track_id", "year", "semester", "label"]];
  for (const [facultyId, f] of content.byFaculty)
    for (const m of f.modules.values()) {
      // Older modules stay listed (marked): moderators may file material from earlier years under them.
      const slot = m.slots[0];
      const track = slot ? f.tracks.get(slot.trackId) : undefined;
      const older = m.status === "archived" ? ` [${m.until ? `jusqu'en ${m.until}` : "ancien programme"}]` : "";
      const label = `${m.id}: ${m.code} · ${m.name.fr}${track ? ` (${slot?.yearId.toUpperCase()} ${track.code})` : ""}${older}`;
      rows.push([m.id, m.code, m.name.fr, facultyId, slot?.trackId ?? "", slot?.yearId ?? "", slot?.semesterId ?? "", label]);
    }
  return `${rows.map((r) => r.map(csvCell).join(",")).join("\n")}\n`;
}
