// pnpm taxonomy:report — cross-check the catalog against FINFO timetables (content/sources/finfo-timetables.json).
// For every track/year/semester: modules taught in the timetables but missing from the catalog, catalog modules
// absent from the latest timetable, and how the timetable changed from one academic year to the next.
// Output is Markdown; it is a research aid for maintainers, never applied automatically.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadContent } from "../src/lib/content/load.ts";

type Timetable = { academicYear: string; track: string; year: string; semester: string; modules: string[] };
const { timetables } = JSON.parse(readFileSync(join(process.cwd(), "content", "sources", "finfo-timetables.json"), "utf8")) as { timetables: Timetable[] };
const faculty = loadContent().byFaculty.get("informatique");
if (!faculty) throw new Error("no faculty");

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const compact = (s: string) => norm(s).replace(/ /g, "");

/** Does a timetable entry (name, code or a truncated cell) designate this module? */
function matches(entry: string, mod: { code: string; name: { fr: string; en?: string }; aliases: string[] }): boolean {
  const e = compact(entry);
  if (e.length < 2) return false;
  const keys = [mod.code, mod.name.fr, mod.name.en ?? "", ...mod.aliases].map(compact).filter(Boolean);
  return keys.some((k) => k === e || (k.length >= 6 && e.endsWith(k)) || (e.length >= 4 && (k.startsWith(e) || (e.startsWith(k) && k.length >= 4))));
}

const slots = new Map<string, Timetable[]>();
for (const t of timetables) {
  const key = `${t.track} ${t.year} ${t.semester}`;
  slots.set(key, [...(slots.get(key) ?? []), t].sort((a, b) => a.academicYear.localeCompare(b.academicYear)));
}

const lines: string[] = ["# Catalog vs FINFO timetables", ""];
for (const [key, history] of [...slots].sort()) {
  const [trackId, yearId, semesterId] = key.split(" ") as [string, string, string];
  const track = faculty.tracks.get(trackId);
  const year = track?.years.find((y) => y.id === yearId);
  const ids = year?.semesters.find((s) => s.id === semesterId)?.moduleIds ?? [];
  const mods = ids.map((id) => faculty.modules.get(id)).filter((m) => m !== undefined);
  const latest = history.at(-1);
  if (!latest) continue;
  const missing = latest.modules.filter((e) => !mods.some((m) => matches(e, m)));
  const absent = mods.filter((m) => m.status === "active" && !latest.modules.some((e) => matches(e, m)));
  lines.push(`## ${key}${year?.inheritedFrom ? ` (year inherited from ${year.inheritedFrom})` : ""}${track ? "" : " — track missing from catalog"}`);
  lines.push(`Years seen: ${history.map((h) => h.academicYear).join(", ")}`);
  lines.push(`- In ${latest.academicYear} timetable, not in catalog: ${missing.length ? missing.map((m) => `\`${m}\``).join(", ") : "none"}`);
  lines.push(`- In catalog, not in ${latest.academicYear} timetable: ${absent.length ? absent.map((m) => `\`${m.id}\` (${m.code})`).join(", ") : "none"}`);
  for (let i = 1; i < history.length; i++) {
    const before = history[i - 1];
    const now = history[i];
    if (!before || !now) continue;
    const gone = before.modules.filter((e) => !now.modules.some((x) => compact(x) === compact(e)));
    const added = now.modules.filter((e) => !before.modules.some((x) => compact(x) === compact(e)));
    if (gone.length || added.length) lines.push(`- ${before.academicYear} → ${now.academicYear}: added ${added.map((m) => `\`${m}\``).join(", ") || "none"}; dropped ${gone.map((m) => `\`${m}\``).join(", ") || "none"}`);
  }
  lines.push("");
}
console.log(lines.join("\n"));
