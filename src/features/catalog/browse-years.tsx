import Link from "next/link";
import { pick, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { getFaculty, getTracks } from "@/lib/content/queries";
import { programYears } from "@/lib/content/schemas";
import { yearLabel } from "./labels";
import { routes } from "./routes";

/**
 * Year first, then specialty (docs/15-ux-research.md D4): every student knows their year;
 * many L1 students have no specialty yet. Each year lists the specialties taught that year.
 */
export function BrowseYears({ locale, facultyId, t }: { locale: Locale; facultyId: string; t: Dictionary }) {
  const faculty = getFaculty(facultyId);
  const tracks = getTracks(facultyId, { includeArchived: false });

  return (
    <div className="flex flex-col gap-12">
      <nav aria-label={t.browse.cycles} className="sticky top-14 z-20 -mx-4 flex gap-2 overflow-x-auto bg-bg/90 px-4 py-2 backdrop-blur md:top-16 md:mx-0 md:px-0">
        {faculty.programs.map((p) => (
          <a key={p.id} href={`#${p.id}`} className="flex h-10 shrink-0 items-center rounded-full border border-line px-4 text-sm text-fg-muted hover:border-line-strong hover:text-fg">
            {pick(p.name, locale)}
          </a>
        ))}
      </nav>

      {faculty.programs.map((p) => (
        <section key={p.id} id={p.id} aria-labelledby={`${p.id}-title`} className="flex scroll-mt-32 flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 id={`${p.id}-title`} className="text-xl text-fg">{pick(p.name, locale)}</h2>
            {p.description && <p className="text-sm text-fg-subtle">{pick(p.description, locale)}</p>}
          </div>
          {programYears[p.id].map((year) => {
            const owners = tracks.filter((track) => track.program === p.id && track.years.some((y) => y.id === year && !y.inheritedFrom));
            if (owners.length === 0) return null;
            return (
              <div key={year} id={year} className="flex scroll-mt-32 flex-col gap-3">
                <h3 className="font-mono text-lg text-fg">{yearLabel(year)}</h3>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {owners.map((track) => {
                    const y = track.years.find((ty) => ty.id === year);
                    const modules = y?.semesters.reduce((sum, s) => sum + s.moduleIds.length, 0) ?? 0;
                    return (
                      <li key={track.id}>
                        <Link
                          href={routes.trackYear(locale, facultyId, track.id, year)}
                          className="flex min-h-16 items-center gap-4 rounded-lg border border-line bg-surface px-4 py-3 shadow-inset transition-colors duration-150 hover:border-line-strong hover:bg-surface-2"
                        >
                          <span className="w-16 shrink-0 font-mono text-lg text-fg">{track.code}</span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-sm text-fg">{pick(track.name, locale)}</span>
                            <span className="text-xs text-fg-subtle">{plural(locale, t.catalog.modules, modules)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

/** Year shortcuts for the home page, grouped by cycle: one tap to your year's specialties. */
export function YearShortcuts({ locale, facultyId, label }: { locale: Locale; facultyId: string; label: string }) {
  const tracks = getTracks(facultyId, { includeArchived: false });
  const groups = getFaculty(facultyId).programs.map((p) => ({
    id: p.id,
    name: pick(p.name, locale),
    years: programYears[p.id].filter((year) => tracks.some((tr) => tr.program === p.id && tr.years.some((y) => y.id === year && !y.inheritedFrom))),
  }));
  return (
    <nav aria-label={label} className="flex flex-col items-center gap-3">
      <p className="text-xs text-fg-subtle">{label}</p>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {groups.map((g) => (
          <ul key={g.id} aria-label={g.name} className="flex gap-1.5">
            {g.years.map((year) => (
              <li key={year}>
                <Link href={routes.browse(locale, year)} className="flex h-10 min-w-11 items-center justify-center rounded-md border border-line bg-surface px-2.5 font-mono text-sm text-fg-muted hover:border-line-strong hover:text-fg">
                  {yearLabel(year)}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </nav>
  );
}
