import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { locales } from "@/i18n/config";
import { getContent, getFaculties, getModuleResources, getTracks } from "@/lib/content/queries";

export const dynamic = "force-static";

/** Every public page in both locales, with hreflang alternates. docs/12-quality.md §4. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; lastModified?: string }[] = [{ path: "/" }];
  for (const f of getFaculties()) {
    paths.push({ path: `/${f.id}/` });
    for (const t of getTracks(f.id)) {
      paths.push({ path: `/${f.id}/${t.id}/` });
      for (const y of t.years) if (!y.inheritedFrom) paths.push({ path: `/${f.id}/${t.id}/${y.id}/` });
    }
    for (const id of getContent().byFaculty.get(f.id)?.modules.keys() ?? []) {
      const latest = getModuleResources(f.id, id).map((r) => r.addedAt).sort().at(-1);
      paths.push({ path: `/${f.id}/m/${id}/`, ...(latest ? { lastModified: latest } : {}) });
    }
  }
  return paths.flatMap(({ path, lastModified }) =>
    locales.map((locale) => ({
      url: `${site.url}/${locale}${path}`,
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`])) },
    })),
  );
}
