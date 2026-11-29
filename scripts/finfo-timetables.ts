// pnpm finfo:timetables — collect FINFO class timetables (current and archived) into content/sources/finfo-timetables.json.
// Timetables are the most reliable record of which modules were really taught, per track, year, semester
// and academic year. Sources: the live FINFO page plus Wayback Machine captures of earlier versions.
// Needs `pdftotext` (poppler). PDFs are cached in .cache/finfo/. The JSON output is committed and read by
// scripts/taxonomy-report.ts; the build never reads it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PAGES = [
  "https://finfo.usthb.dz/etudes/emploi-du-temps",
  // Earlier versions of the timetable page (each lists one or two semesters).
  "https://web.archive.org/web/20240427120626/https://finfo.usthb.dz/index.php/emplois-du-temps/",
  "https://web.archive.org/web/20250920130211/https://finfo.usthb.dz/index.php/emplois-du-temps/2/",
  "https://web.archive.org/web/20250725091414/https://finfo.usthb.dz/index.php/emplois-du-temps/",
  "https://web.archive.org/web/20251113130435/https://finfo.usthb.dz/index.php/emplois-du-temps/",
];

/** Class label in a timetable header → track id. Year number comes from the header ("2nd year", "2 année"). */
const TRACKS: [RegExp, string][] = [
  [/ING\.?\s*IA/i, "ing-ia"],
  [/CS\.ENG/i, "ing-sec"],
  [/SOFT\.ENG/i, "ing-soft"],
  [/ING\.INFO/i, "ing-tc"],
  [/LIC\.?\s*INFORMATIQUE$/i, "licence-l1"],
  [/LICENCE INFORMATIQUE GENERALE/i, "licence-acad"],
  [/LIC\.?\s*ISIL/i, "licence-isil"],
  [/LIC\.?\s*SIGL/i, "licence-sigl"],
  [/LIC\.?\s*GTR/i, "licence-gtr"],
  [/BIG DATA/i, "master-bigdata"],
  [/BIOINFO/i, "master-bioinfo"],
  [/HPC/i, "master-hpc"],
  [/MASTER IL\b/i, "master-il"],
  [/INFORMATIQUE VISUELLE/i, "master-iv"],
  [/RESEAUX ET SYSTEMES DISTRIBUES/i, "master-rsd"],
  [/SECURITE DES SYSTEMES INFORMATIQUES/i, "master-ssi"],
  [/SYSTEMES INFORMATIQUES INTELLIGENTS/i, "master-sii"],
];
const PROGRAM: Record<string, "l" | "ing" | "m"> = {};
for (const [, id] of TRACKS) PROGRAM[id] = id.startsWith("licence") ? "l" : id.startsWith("ing") ? "ing" : "m";
const YEAR_SEMESTERS: Record<string, [string, string]> = {
  l1: ["s1", "s2"], l2: ["s3", "s4"], l3: ["s5", "s6"], m1: ["s1", "s2"], m2: ["s3", "s4"],
  ing1: ["s1", "s2"], ing2: ["s3", "s4"], ing3: ["s5", "s6"], ing4: ["s7", "s8"], ing5: ["s9", "s10"],
};

type Link = { academicYear: string; semester: 1 | 2; label: string; url: string };
export type Timetable = { academicYear: string; track: string; year: string; semester: string; label: string; source: string; modules: string[] };

const cacheDir = join(process.cwd(), ".cache", "finfo");
mkdirSync(cacheDir, { recursive: true });

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', nbsp: " ", rsquo: "’", lsquo: "‘", eacute: "é", egrave: "è", ecirc: "ê", agrave: "à", acirc: "â", ccedil: "ç", icirc: "î", ocirc: "ô", ucirc: "û", ugrave: "ù", laquo: "«", raquo: "»" };
const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITIES[name.toLowerCase()] ?? m)
    .trim();

async function fetchText(url: string): Promise<string> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (res.ok) return await res.text();
    } catch {
      // retry below
    }
    await new Promise((r) => setTimeout(r, attempt * 3000));
  }
  throw new Error(`could not fetch ${url}`);
}

/** Timetable links of one page, with the academic year and semester of the heading above them. */
async function links(page: string): Promise<Link[]> {
  const html = await fetchText(page);
  const out: Link[] = [];
  let current: { academicYear: string; semester: 1 | 2 } | null = null;
  for (const m of html.matchAll(/<(h[1-6]|strong)[^>]*>([\s\S]*?)<\/\1>|<a[^>]*href="([^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (m[1]) {
      const h = decode(m[2] ?? "").match(/(premier|second|deuxi[eè]me)\s+semestre de l.ann[ée]e\s+(20\d\d)[/-](20\d\d)/i);
      if (h) current = { academicYear: `${h[2]}-${h[3]}`, semester: h[1]?.toLowerCase() === "premier" ? 1 : 2 };
      continue;
    }
    const label = decode(m[4] ?? "");
    if (!current || !/^emp(l)?oi/i.test(label)) continue;
    let url = decode(m[3] ?? "");
    if (url.startsWith("../")) url = `https://finfo.usthb.dz/${url.slice(3)}`;
    // Archived links: ask the Wayback Machine for the original bytes.
    url = url.replace(/^(?:https?:\/\/web\.archive\.org)?\/web\/(\d+)[a-z_]*\//, "https://web.archive.org/web/$1id_/");
    out.push({ ...current, label, url });
  }
  return out;
}

async function download(url: string): Promise<string | null> {
  const file = join(cacheDir, `${Buffer.from(url).toString("base64url").slice(-80)}.pdf`);
  if (!existsSync(file) || statSync(file).size < 1000) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!res.ok) return null;
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    } catch {
      return null;
    }
  }
  return readFileSync(file).subarray(0, 4).toString() === "%PDF" ? file : null;
}

const pdftotext = (file: string, page: number) => execFileSync("pdftotext", ["-raw", "-f", String(page), "-l", String(page), file, "-"], { encoding: "utf8" });
const pageCount = (file: string) => Number(execFileSync("pdfinfo", [file], { encoding: "utf8" }).match(/^Pages:\s+(\d+)/m)?.[1] ?? 0);

/** Track, year and semester from a page header ("Schedules of : 3rd year SOFT.ENG -- Section: A" / "Emplois du temps de la 2 année LIC.GTR"). */
function header(text: string): { track: string; year: string; semester: string; label: string; academicYear: string } | null {
  const cls = text.match(/(?:Schedules of\s*:|Emplois du temps de la)\s*(?:(\d)\s*(?:st|nd|rd|th)?\s*(?:year|année)\s+)?(.+?)(?:\s+--\s*Section.*|\s+Section.*)?$/m);
  const when = text.match(/(?:College year|Année Universitaire)\s*:\s*(20\d\d)\/(20\d\d)\s+(?:Semester|Semestre)\s*:\s*(\d)/);
  if (!cls || !when) return null;
  const label = (cls[2] ?? "").replace(/\s+--\s*\d+$/, "").trim();
  const track = TRACKS.find(([re]) => re.test(label))?.[1];
  const n = cls[1] ?? label.match(/--\s*(\d)/)?.[1] ?? "1";
  if (!track) return null;
  const year = `${PROGRAM[track]}${n}`;
  const semesters = YEAR_SEMESTERS[year];
  if (!semesters) return null;
  return { track, year, semester: semesters[Number(when[3]) === 2 ? 1 : 0], label: `${n} ${label}`, academicYear: `${when[1]}-${when[2]}` };
}

const DAY = /^(Sat|Sun|Mon|Tue|Wed|Thu|Fri|Sam|Dim|Lun|Mar|Mer|Jeu|Ven)\b/;
const isTeacherish = (t: string) => /^[A-ZÉÈÀÂÎÔÛ][A-ZÉÈÀÂÎÔÛ'’.,-]+$/.test(t) && !/^(IA|IHM|SQL|POO|TIC|TP|TD|BD|SE|GL|RO|II|III|IV)$/.test(t);

/** Module names (new format) or codes (old French format) taught on one page. */
export function modulesOf(text: string): string[] {
  const found = new Set<string>();
  const joined = text.replace(/\s*\n\s*/g, " ");
  // New format, group sessions: "G1:TP.C3A/Algorithmique et Complexité Avancées -- PW, ANANE"
  for (const m of joined.matchAll(/G\d+\s*:\s*[^/\s]*\s*\/\s*([^/]+?)\s+--\s+(?:DW|PW|TD|TP|Course)\b/g)) found.add((m[1] ?? "").trim());
  // New format, lectures: "Génie logiciel course :C204HACHEMI" — walk back to the start of the name.
  for (const m of joined.matchAll(/([^]{0,160}?)\s+course\s*:/g)) {
    const tokens = (m[1] ?? "").split(/\s+/);
    const name: string[] = [];
    for (let i = tokens.length - 1; i >= 0; i--) {
      const t = tokens[i] ?? "";
      if (!t || DAY.test(t) || t === "--" || /,$/.test(t) || (isTeacherish(t) && name.length)) break;
      if (isTeacherish(t) && !name.length && i < tokens.length - 1) break;
      name.unshift(t);
      if (name.length > 10) break;
    }
    const value = name.join(" ").replace(/^[:\-/]+/, "").trim();
    if (value.length > 1 && !/^(DW|PW)\b/.test(value)) found.add(value);
  }
  // Old format: "G1:TD ((102) ALGO2, Gueraichi" and "ALGO2\ncours(143T )".
  for (const m of joined.matchAll(/G\d+\s*:\s*(?:TD|TP)\s*\(\(?[^)]*\)\s*([^,]+?)\s*,/g)) found.add((m[1] ?? "").trim());
  const lines = text.split("\n").map((l) => l.trim());
  lines.forEach((line, i) => {
    if (/^cours\s*\(/i.test(line) && i > 0) {
      const prev = (lines[i - 1] ?? "").replace(DAY, "").trim();
      if (prev && prev.length <= 40) found.add(prev);
    }
  });
  const list = [...found].map((s) => s.replace(/\s+/g, " ").replace(/\s*\(a distance\)$/i, "").trim()).filter((s) => s.length > 1 && !/^\d+$/.test(s));
  // Drop noise: "149TAZZOUNE Génie logiciel" (room + teacher glued before a name found elsewhere) and
  // truncated cells ("Développem" when "Développement mobile" is there).
  return list.filter((x) => !list.some((y) => y !== x && (x.endsWith(` ${y}`) || (y.startsWith(x) && y.length > x.length))));
}

const all: Link[] = [];
for (const page of PAGES) {
  try {
    all.push(...(await links(page)));
  } catch (error) {
    console.warn(`skip page ${page}: ${(error as Error).message}`);
  }
}
const unique = [...new Map(all.map((l) => [l.url, l])).values()];

const merged = new Map<string, Timetable>();
let pdfs = 0;
for (const link of unique) {
  const file = await download(link.url);
  if (!file) {
    console.warn(`unreadable: ${link.academicYear} S${link.semester} ${link.label} (${link.url})`);
    continue;
  }
  pdfs++;
  for (let p = 1; p <= pageCount(file); p++) {
    const text = pdftotext(file, p);
    const h = header(text);
    if (!h) continue;
    const key = `${h.academicYear}|${h.track}|${h.year}|${h.semester}`;
    const entry = merged.get(key) ?? { academicYear: h.academicYear, track: h.track, year: h.year, semester: h.semester, label: h.label, source: link.url, modules: [] };
    entry.modules = [...new Set([...entry.modules, ...modulesOf(text)])].sort((a, b) => a.localeCompare(b, "fr"));
    merged.set(key, entry);
  }
}

const timetables = [...merged.values()].sort((a, b) => a.academicYear.localeCompare(b.academicYear) || a.track.localeCompare(b.track) || a.semester.localeCompare(b.semester, "en", { numeric: true }));
const outDir = join(process.cwd(), "content", "sources");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "finfo-timetables.json"), `${JSON.stringify({ generated: true, source: PAGES[0], fetchedAt: new Date().toISOString().slice(0, 10), timetables }, null, 2)}\n`);
console.log(`${unique.length} timetable links, ${pdfs} PDFs read, ${timetables.length} track/year/semester timetables written to content/sources/finfo-timetables.json`);
