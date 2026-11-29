#!/usr/bin/env node
// Prints the live USTHB Library catalog: tracks, years, semesters and module IDs.
// Usage: node catalog.mjs [filter...]   e.g. "node catalog.mjs master" or "node catalog.mjs ing-sec ing4"
// A filter keeps tracks whose id, code or name contains every filter word (case-insensitive).

const SITE = "https://library.microclub.info";
const filters = process.argv.slice(2).map((f) => f.toLowerCase());

const res = await fetch(`${SITE}/data/catalog.json`);
if (!res.ok) {
  console.error(`Could not load ${SITE}/data/catalog.json (HTTP ${res.status})`);
  process.exit(1);
}
const catalog = await res.json();

for (const t of catalog.tracks) {
  if (t.st === "archived") continue;
  const own = t.y.filter((y) => !y.from).map((y) => y.id.toUpperCase());
  const span = own.length > 1 ? `${own[0]}-${own.at(-1)}` : (own[0] ?? "");
  const haystack = `${t.id} ${t.c} ${t.p} ${t.n.fr} ${t.n.en ?? ""} ${t.y.map((y) => y.id).join(" ")}`.toLowerCase();
  if (!filters.every((f) => haystack.includes(f))) continue;
  console.log(`\nTRACK ${t.id}  (${span} ${t.c}, ${t.p}) ${t.n.fr}${t.n.en && t.n.en !== t.n.fr ? ` / ${t.n.en}` : ""}`);
  for (const y of t.y) {
    if (y.from) {
      console.log(`  ${y.id}: shared with track ${y.from} (use its modules)`);
      continue;
    }
    for (const s of y.s) {
      console.log(`  ${y.id} ${s.id}:`);
      for (const id of s.m) {
        const m = catalog.modules[id];
        if (!m) continue;
        const years = m.fy || m.uy ? ` (taught ${m.fy ?? "…"} to ${m.uy ?? "now"})` : "";
        const retired = m.st === "archived" ? `  NO LONGER TAUGHT${m.rb ? `, replaced by ${m.rb}` : ""}` : "";
        console.log(`    ${id}  [${m.c}] ${m.n.fr}${m.n.en && m.n.en !== m.n.fr ? ` / ${m.n.en}` : ""}${years}${retired}`);
      }
    }
  }
}
console.log(`\nResource types: cours td tp examens corriges beskri resumes projets livres autre`);
