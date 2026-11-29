#!/usr/bin/env node
// Validates entries against the live USTHB Library catalog, then submits them to the
// contribution form (the same Google Form the website posts to).
// Usage: node submit.mjs <entries.json> [--dry-run]
// entries.json: an array of entries, fields documented in ../SKILL.md ("Entry format").
// Always run with --dry-run first. Without it, valid entries are sent.

import { readFileSync } from "node:fs";
import { coveredBy, driveIdOf, fileCount, fingerprint } from "./drive.mjs";

const SITE = "https://library.microclub.info";
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScmJX-XywJRj4wVgvauyLGNL2z10vqeVwR7bC_B49atGF32bw/formResponse";
const ENTRY = {
  url: "entry.623225654",
  title: "entry.951470150",
  types: "entry.131479862",
  academic_year: "entry.1638027595",
  languages: "entry.1222424712",
  scope: "entry.1348715560",
  module_id: "entry.1773897947",
  track: "entry.1586641782",
  year: "entry.240304220",
  semester: "entry.835950427",
  module_name: "entry.109665333",
  contributor: "entry.1006892922",
  notes: "entry.1628398319",
};
const TYPES = ["cours", "td", "tp", "examens", "corriges", "beskri", "resumes", "projets", "livres", "autre"];
const PROGRAM_YEARS = { licence: ["l1", "l2", "l3"], master: ["m1", "m2"], ingenieur: ["ing1", "ing2", "ing3", "ing4", "ing5"] };
const YEAR_SEMESTERS = { l1: ["s1", "s2"], l2: ["s3", "s4"], l3: ["s5", "s6"], m1: ["s1", "s2"], m2: ["s3", "s4"], ing1: ["s1", "s2"], ing2: ["s3", "s4"], ing3: ["s5", "s6"], ing4: ["s7", "s8"], ing5: ["s9", "s10"] };
const CONTACT = /@|https?:|www\.|\d{6,}|\+?\d[\d\s.-]{7,}\d/i;

const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node submit.mjs <entries.json> [--dry-run]");
  process.exit(1);
}
const dryRun = flag === "--dry-run";
const entries = JSON.parse(readFileSync(file, "utf8"));
if (!Array.isArray(entries)) throw new Error("entries.json must be a JSON array");

const res = await fetch(`${SITE}/data/catalog.json`);
if (!res.ok) throw new Error(`Could not load the catalog (HTTP ${res.status})`);
const catalog = await res.json();
// Older tracks and modules are valid targets: material from earlier academic years belongs to them.
const tracks = new Map(catalog.tracks.map((t) => [t.id, t]));
/** "<drive id>|<target>" of every published resource: the same Drive may sit on several modules. */
const published = new Set(catalog.resources.map((r) => `${driveIdOf(r.u)}|${r.t}`));

/** Track/year/semester slots where a module is taught. */
function slotsOf(moduleId) {
  const out = [];
  for (const t of tracks.values()) for (const y of t.y) for (const s of y.s) if (s.m.includes(moduleId)) out.push({ track: t.id, year: y.id, semester: s.id });
  return out;
}

const list = (v) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => String(x).trim().toLowerCase()).filter(Boolean);
const seen = new Set();

function check(e) {
  const errors = [];
  const url = String(e.url ?? "").trim().replace(/[?&]usp=(sharing|drive_link|drive_web)$/, "");
  const id = driveIdOf(url);
  if (!id) errors.push("url is not a Google Drive or Docs link");

  const title = String(e.title ?? "").trim();
  if (title.length < 3 || title.length > 120) errors.push("title must be 3 to 120 characters");

  const types = list(e.types);
  if (!types.length || types.some((t) => !TYPES.includes(t))) errors.push(`types must be a non-empty subset of ${TYPES.join(",")}`);

  const ay = String(e.academic_year ?? "").trim();
  const ayOk = !ay || ay === "several" || (/^(20\d{2})-(20\d{2})$/.test(ay) && Number(ay.slice(5)) === Number(ay.slice(0, 4)) + 1);
  if (!ayOk) errors.push('academic_year must be like "2024-2025", "several" or empty');

  const languages = list(e.languages ?? "fr");
  if (!languages.length || languages.some((l) => l !== "fr" && l !== "en")) errors.push("languages must be fr, en or fr,en");

  const scope = e.scope;
  let track = String(e.track ?? "").trim();
  let year = String(e.year ?? "").trim().toLowerCase();
  let semester = String(e.semester ?? "").trim().toLowerCase();
  // One module, or several (array or comma list) when a subject Drive fits the same course in several tracks.
  const moduleList = list(e.module_id);
  let moduleId = moduleList[0] ?? "";
  const alsoIds = moduleList.slice(1);

  const moduleName = String(e.module_name ?? "").replace(/\s+/g, " ").trim();
  let proposed = "";

  if (scope === "module" && !moduleId && moduleName) {
    // A course missing from the catalog: the moderator's approval creates the module.
    const t = tracks.get(track);
    const name = moduleName.split(/\s+·\s+/).at(-1) ?? "";
    if (!t) errors.push(`unknown track "${track}" (a new module needs an existing track)`);
    else if (!PROGRAM_YEARS[t.p]?.includes(year)) errors.push(`year "${year}" is not part of the ${t.p} programme`);
    else if (t.y.some((y) => y.id === year && y.from)) errors.push(`${track} ${year} is shared with track ${t.y.find((y) => y.id === year)?.from}: use that track`);
    else if (!YEAR_SEMESTERS[year]?.includes(semester)) errors.push(`semester "${semester}" is not in year ${year}`);
    else if (name.length < 2 || moduleName.length > 120) errors.push("module_name must be \"CODE · Full name\" or a full name (2 to 120 characters)");
    else {
      const key = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const code = moduleName.includes(" · ") ? moduleName.split(" · ")[0].trim().toUpperCase() : "";
      const here = t.y.find((y) => y.id === year)?.s.find((s) => s.id === semester)?.m ?? [];
      const same = here.find((id) => {
        const m = catalog.modules[id];
        return m && (key(m.n.fr) === key(name) || (m.n.en && key(m.n.en) === key(name)) || (code && m.c.toUpperCase() === code));
      });
      if (same) moduleId = same; // already in the catalog: link to it instead
      else proposed = moduleName;
    }
  } else if (scope === "module") {
    const mod = catalog.modules[moduleId];
    if (!mod) errors.push(`unknown module_id "${moduleId}"`);
    else {
      const slots = slotsOf(moduleId);
      const slot = slots.find((s) => (!track || s.track === track) && (!year || s.year === year) && (!semester || s.semester === semester));
      if (!slot) errors.push(`module ${moduleId} is not taught in ${[track, year, semester].filter(Boolean).join(" ")}`);
      else ({ track, year, semester } = slot);
    }
    for (const other of alsoIds) if (!catalog.modules[other]) errors.push(`unknown module_id "${other}"`);
  } else if (scope === "collection") {
    const t = tracks.get(track);
    if (!t) errors.push(`unknown track "${track}"`);
    else {
      const y = year ? t.y.find((x) => x.id === year && !x.from) : null;
      if (year && !y) errors.push(`track ${track} has no own year ${year}`);
      if (semester && (!y || !y.s.some((s) => s.id === semester))) errors.push(`semester ${semester} is not in ${track} ${year}`);
    }
  } else errors.push('scope must be "module" or "collection"');

  const contributor = String(e.contributor ?? "").trim();
  if (contributor.length > 60 || CONTACT.test(contributor)) errors.push("contributor must be a name or club, max 60 characters, no contact details");
  const notes = String(e.notes ?? "").trim().slice(0, 500);

  return {
    errors,
    values: { url, title, types: types.join(","), academic_year: ay, languages: languages.join(","), scope, module_id: scope === "module" ? [...new Set([moduleId, ...alsoIds])].filter(Boolean).join(",") : "", track, year, semester, module_name: proposed, contributor, notes },
  };
}

const checked = entries.map((e, i) => ({ n: i + 1, warnings: [], ...check(e) }));

// ---- Duplicates: the same material under another link (copies, re-uploads, shared sub-folders) ----
// Compared only with resources on the same target (same module, or same track/year/semester collection):
// a whole-year drive that contains already published module folders is not a duplicate.
const SAME = 0.8; // share of a candidate's files already present elsewhere that makes it a duplicate
const targetKeys = (v) =>
  v.scope === "module"
    ? v.module_id
      ? v.module_id.split(",").map((m) => `module:${m}`)
      : [`module:new:${v.track}:${v.year}:${v.semester}:${v.module_name.toLowerCase()}`]
    : [`collection:${v.track}:${v.year}:${v.semester}`];
const pct = (x) => `${Math.round(x * 100)}%`;
const kept = new Map(); // target -> [{ title, url, ay, fp }] of earlier batch entries

for (const c of checked) {
  if (c.errors.length) continue;
  const v = c.values;
  const fp = await fingerprint(v.url);
  if (!fp.accessible) {
    c.errors.push("link is not accessible (private, deleted or not shared with \"Anyone with the link\")");
    continue;
  }
  const rootId = driveIdOf(v.url);
  // Same link already on some of its modules: keep only the modules where it is new.
  const keys = targetKeys(v).filter((k) => !published.has(`${rootId}|${k}`) && !seen.has(`${rootId}|${k}`));
  if (!keys.length) {
    c.errors.push("duplicate: this link is already published (or earlier in this batch) on every module it targets");
    continue;
  }
  if (v.scope === "module" && v.module_id && keys.length < targetKeys(v).length) {
    c.warnings.push("already published on some of its modules: sending it only for the others");
    v.module_id = keys.map((k) => k.slice("module:".length)).join(",");
  }
  const others = keys.flatMap((key) => [
    ...catalog.resources.filter((r) => r.t === key).map((r) => ({ title: r.ti, url: r.u, ay: r.ay, where: "published" })),
    ...(kept.get(key) ?? []).map((k) => ({ ...k, where: `entry #${k.n}` })),
  ]);
  for (const o of others) {
    const ofp = o.fp ?? (await fingerprint(o.url));
    const otherId = driveIdOf(o.url);
    const share = fileCount(fp) >= 3 ? coveredBy(fp, ofp) : 0;
    const otherYear = o.ay && v.academic_year && o.ay !== v.academic_year && v.academic_year !== "several";
    if (rootId && ofp.folders.has(rootId)) c.errors.push(`duplicate: this folder is inside ${o.where} "${o.title}"`);
    else if (share >= SAME && !otherYear) c.errors.push(`duplicate: ${pct(share)} of its files are already in ${o.where} "${o.title}"`);
    else if (share >= SAME) c.warnings.push(`same file names as ${o.where} "${o.title}" (${pct(share)}), but another academic year: check it is not a copy`);
    else if (otherId && fp.folders.has(otherId)) c.warnings.push(`contains ${o.where} "${o.title}": fine if it adds more material`);
    else if (share >= 0.5) c.warnings.push(`${pct(share)} of its files are also in ${o.where} "${o.title}"`);
  }
  if (!c.errors.length)
    for (const key of keys) {
      seen.add(`${rootId}|${key}`);
      kept.set(key, [...(kept.get(key) ?? []), { n: c.n, title: v.title, url: v.url, ay: v.academic_year, fp }]);
    }
}

const valid = checked.filter((c) => !c.errors.length);
for (const c of checked) {
  const v = c.values;
  const where = v.module_name ? `NEW MODULE "${v.module_name}" in ${v.track} ${v.year} ${v.semester}` : v.scope === "module" ? v.module_id : `${v.track} ${v.year || "(whole track)"} ${v.semester || ""}`.trim();
  console.log(`${c.errors.length ? "✗" : "✓"} #${c.n} ${v.title}  →  ${where}  [${v.types}]${c.errors.length ? `\n    ${c.errors.join("\n    ")}` : ""}${c.warnings.length ? `\n    ⚠ ${c.warnings.join("\n    ⚠ ")}` : ""}`);
}
console.log(`\n${valid.length} valid, ${checked.length - valid.length} invalid.`);

if (dryRun) {
  console.log("Dry run: nothing was sent.");
  process.exit(valid.length === checked.length ? 0 : 2);
}

let sent = 0;
for (const c of valid) {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(c.values)) if (value) body.append(ENTRY[key], value);
  try {
    const r = await fetch(FORM, { method: "POST", body });
    if (r.ok) sent++;
    else console.log(`✗ #${c.n} not sent: HTTP ${r.status}`);
  } catch (err) {
    console.log(`✗ #${c.n} not sent: ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, 800));
}
console.log(`Sent ${sent} of ${valid.length} valid entries. They appear on ${SITE} after a moderator approves them.`);
process.exit(sent === valid.length ? 0 : 1);
