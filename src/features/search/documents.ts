// Builds the per-locale search documents from the content graph (build time).
import { trackLabel, trackYearLabel } from "@/features/catalog/labels";
import { routes } from "@/features/catalog/routes";
import { pick } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Content } from "@/lib/content/model";
import { compact, type SearchDoc } from "./options";

const programNames = { licence: "Licence Bachelor", master: "Master", ingenieur: "Ingénieur Ingenieur Engineering" } as const;

export function buildSearchDocs(content: Content, locale: Locale): SearchDoc[] {
  const docs: SearchDoc[] = [];
  const other: Locale = locale === "fr" ? "en" : "fr";

  for (const [facultyId, f] of content.byFaculty) {
    const order = f.faculty.programs.flatMap((p) => p.trackOrder);
    const rankOf = (trackId?: string) => (trackId ? Math.max(order.indexOf(trackId), 0) : order.length);
    for (const t of f.tracks.values()) {
      const label = trackLabel(t);
      docs.push({
        id: `t:${t.id}`,
        kind: "track",
        code: t.code,
        codeCompact: compact(t.code),
        name: pick(t.name, locale),
        alt: [label, pick(t.name, other), programNames[t.program], ...t.years.map((y) => trackYearLabel(t, y.id))].join(" "),
        context: label,
        href: routes.track(locale, facultyId, t.id),
        trackIds: t.id,
        archived: t.status === "archived",
        rank: rankOf(t.id),
        resources: 0,
      });
    }

    for (const m of f.modules.values()) {
      const slots = m.slots.flatMap((s) => {
        const track = f.tracks.get(s.trackId);
        return track ? [{ ...s, track }] : [];
      });
      // Tracks that inherit a slot's year also count as "this module's tracks" (e.g. ACAD for L1 modules).
      const trackIds = new Set(slots.map((s) => s.trackId));
      for (const t of f.tracks.values())
        for (const y of t.years) if (y.inheritedFrom && slots.some((s) => s.trackId === y.inheritedFrom && s.yearId === y.id)) trackIds.add(t.id);
      const primary = slots[0];
      docs.push({
        id: `m:${m.id}`,
        kind: "module",
        code: m.code,
        codeCompact: compact(m.code),
        name: pick(m.name, locale),
        // Former names and codes stay searchable: students keep using them for years.
        alt: [pick(m.name, other), ...m.aliases, ...m.formerNames.flatMap((f) => [f.name.fr, f.name.en ?? "", f.code ?? ""])].join(" "),
        context: primary ? `${trackYearLabel(primary.track, primary.yearId)} · ${primary.semesterId.toUpperCase()}` : "",
        href: routes.module(locale, facultyId, m.id),
        trackIds: [...trackIds].join(" "),
        archived: m.status === "archived",
        rank: rankOf(primary?.trackId),
        resources: f.resourcesByModule.get(m.id)?.length ?? 0,
      });
    }

    for (const r of f.resources) {
      const mod = r.target.kind === "module" ? f.modules.get(r.target.moduleId) : undefined;
      const track = r.target.kind === "collection" ? f.tracks.get(r.target.trackId) : undefined;
      docs.push({
        id: `r:${r.id}`,
        kind: "resource",
        code: "",
        codeCompact: "",
        name: r.title,
        alt: r.academicYear ?? "",
        context: mod ? `${mod.code} · ${pick(mod.name, locale)}` : track ? (r.target.kind === "collection" && r.target.year ? trackYearLabel(track, r.target.year) : trackLabel(track)) : "",
        href: r.url,
        trackIds: mod ? "" : (track?.id ?? ""),
        archived: false,
        rank: rankOf(track?.id),
        resources: 0,
      });
    }
  }
  return docs;
}
