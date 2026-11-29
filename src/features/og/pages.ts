import "server-only";
import { trackLabel, trackYearLabel } from "@/features/catalog/labels";
import type { Locale } from "@/i18n/config";
import { pick } from "@/i18n/format";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent, getFaculties, getTracks } from "@/lib/content/queries";

export type OgCard = { key: string; eyebrow: string; title: string };

/** Image file name for a locale-less page path: "/" → "home.png", "/informatique/m/acad-thl/" → "informatique-m-acad-thl.png". */
export function ogKey(path: string): string {
  const slug = path.split("/").filter(Boolean).join("-");
  return `${slug || "home"}.png`;
}

/** One card per page that has metadata: the same pages as the sitemap plus the static sections. */
export async function ogCards(locale: Locale): Promise<OgCard[]> {
  const t = await getDictionary(locale);
  const card = (path: string, eyebrow: string, title: string): OgCard => ({ key: ogKey(path), eyebrow, title });
  const cards = [
    card("/", "USTHB", `${t.home.title} ${t.home.titleLine2}`),
    card("/browse/", t.home.subtitle, t.browse.title),
    card("/contribute/", t.contribute.intro, t.contribute.title),
    card("/report/", t.report.intro, t.report.title),
    card("/about/", t.about.intro, t.about.title),
    card("/favorites/", "USTHB", t.favorites.title),
    card("/settings/", "USTHB", t.settings.title),
  ];

  for (const f of getFaculties()) {
    const facultyName = pick(f.name, locale);
    cards.push(card(`/${f.id}/`, "USTHB", facultyName));
    const content = getContent().byFaculty.get(f.id);
    const context = new Map<string, string>();
    for (const tr of getTracks(f.id)) {
      const name = pick(tr.name, locale);
      cards.push(card(`/${f.id}/${tr.id}/`, `${t.programs[tr.program]} · ${trackLabel(tr)}`, name));
      for (const y of tr.years) {
        if (!y.inheritedFrom) cards.push(card(`/${f.id}/${tr.id}/${y.id}/`, name, trackYearLabel(tr, y.id)));
        for (const s of y.semesters)
          for (const id of s.moduleIds) if (!context.has(id) && !y.inheritedFrom) context.set(id, `${trackYearLabel(tr, y.id)} · ${s.id.toUpperCase()}`);
      }
    }
    for (const mod of content?.modules.values() ?? []) {
      const where = context.get(mod.id);
      cards.push(card(`/${f.id}/m/${mod.id}/`, where ? `${mod.code} · ${where}` : mod.code, pick(mod.name, locale)));
    }
  }
  return cards;
}
