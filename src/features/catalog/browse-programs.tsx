import { ModuleTile } from "@/components/catalog/module-tile";
import { pick, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { getFaculty, getTracks } from "@/lib/content/queries";
import { trackLabel } from "./labels";
import { routes } from "./routes";

/** Mass-style sections: one per program, each a grid of track tiles. Used on home and faculty pages. */
export function BrowsePrograms({ locale, facultyId, t }: { locale: Locale; facultyId: string; t: Dictionary }) {
  const faculty = getFaculty(facultyId);
  const tracks = getTracks(facultyId);
  return (
    <div className="flex flex-col gap-10">
      {faculty.programs.map((p) => (
        <section key={p.id} id={p.id} aria-labelledby={`${p.id}-title`} className="flex scroll-mt-20 flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`${p.id}-title`} className="text-base text-fg-muted">{pick(p.name, locale)}</h2>
            {p.description && <p className="text-xs text-fg-subtle">{pick(p.description, locale)}</p>}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 lg:grid-cols-4">
            {tracks
              .filter((track) => track.program === p.id)
              .map((track) => {
                const modules = new Set(track.years.flatMap((y) => y.semesters.flatMap((s) => s.moduleIds))).size;
                return (
                  <li key={track.id}>
                    <ModuleTile
                      href={routes.track(locale, facultyId, track.id)}
                      id={track.id}
                      code={track.code}
                      name={pick(track.name, locale)}
                      meta={trackLabel(track)}
                      countLabel={plural(locale, t.catalog.modules, modules)}
                      empty={modules === 0}
                    />
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
