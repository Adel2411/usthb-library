import "server-only";
import { trackLabel, yearLabel } from "@/features/catalog/labels";
import type { Locale } from "@/i18n/config";
import { format, pick, plural } from "@/i18n/format";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent, getFaculties, getResourceCount, getTracks } from "@/lib/content/queries";

export type OgIcon = "browse" | "contribute" | "report" | "about" | "favorites" | "settings";

/** The square on the right, drawn like a module tile: a code, an icon or the logo. */
export type OgTile = { kind: "code"; text: string; seed: string } | { kind: "icon"; icon: OgIcon } | { kind: "logo" };

export type OgCard = {
  key: string;
  tile: OgTile;
  /** Context pills above the title ("L2 ACAD", "S4"). */
  chips: string[];
  title: string;
  description?: string;
  /** Footer fact, e.g. "6 resources". */
  stat?: string;
};

/** Image file name for a locale-less page path: "/" → "home.png", "/informatique/m/acad-thl/" → "informatique-m-acad-thl.png". */
export function ogKey(path: string): string {
  const slug = path.split("/").filter(Boolean).join("-");
  return `${slug || "home"}.png`;
}

/** One card per page that has metadata: the sitemap pages plus the static sections. */
export async function ogCards(locale: Locale): Promise<OgCard[]> {
  const t = await getDictionary(locale);
  const count = (n: number) => (n > 0 ? plural(locale, t.resource.count, n) : undefined);
  const page = (path: string, icon: OgIcon, title: string, description?: string): OgCard => ({ key: ogKey(path), tile: { kind: "icon", icon }, chips: [], title, ...(description ? { description } : {}) });

  const cards: OgCard[] = [
    { key: ogKey("/"), tile: { kind: "logo" }, chips: [t.programs.licence, t.programs.ingenieur, t.programs.master], title: `${t.home.title} ${t.home.titleLine2}`, description: t.home.subtitle },
    page("/browse/", "browse", t.browse.title, t.browse.body),
    page("/contribute/", "contribute", t.contribute.title, t.contribute.intro),
    page("/report/", "report", t.report.title, t.report.intro),
    page("/about/", "about", t.about.title, t.about.intro),
    page("/favorites/", "favorites", t.favorites.title, t.home.subtitle),
    page("/settings/", "settings", t.settings.title, t.home.subtitle),
  ];

  for (const f of getFaculties()) {
    const name = pick(f.name, locale);
    const content = getContent().byFaculty.get(f.id);
    cards.push({ key: ogKey(`/${f.id}/`), tile: { kind: "logo" }, chips: ["USTHB"], title: name, description: format(t.catalog.facultyDescription, { name }) });

    // First own slot of each module, for its context chips.
    const slot = new Map<string, string[]>();
    for (const tr of getTracks(f.id)) {
      const trackName = pick(tr.name, locale);
      const own = tr.years.filter((y) => !y.inheritedFrom);
      cards.push({ key: ogKey(`/${f.id}/${tr.id}/`), tile: { kind: "code", text: tr.code, seed: tr.id }, chips: [t.programs[tr.program], trackLabel(tr)], title: trackName, description: format(t.catalog.trackDescription, { name: trackName }) });
      for (const y of own) {
        cards.push({ key: ogKey(`/${f.id}/${tr.id}/${y.id}/`), tile: { kind: "code", text: yearLabel(y.id), seed: `${tr.id}-${y.id}` }, chips: [t.programs[tr.program], `${yearLabel(y.id)} ${tr.code}`], title: trackName });
        for (const s of y.semesters) for (const id of s.moduleIds) if (!slot.has(id)) slot.set(id, [`${yearLabel(y.id)} ${tr.code}`, s.id.toUpperCase()]);
      }
    }
    for (const mod of content?.modules.values() ?? []) {
      const stat = count(getResourceCount(f.id, mod.id));
      cards.push({ key: ogKey(`/${f.id}/m/${mod.id}/`), tile: { kind: "code", text: mod.code, seed: mod.id }, chips: slot.get(mod.id) ?? [], title: pick(mod.name, locale), ...(stat ? { stat } : {}) });
    }
  }
  return cards;
}
