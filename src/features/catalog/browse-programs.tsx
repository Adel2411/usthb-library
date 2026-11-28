import { ProgramSection } from "@/components/catalog/program-section";
import { pick } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import { getFaculty, getTracks } from "@/lib/content/queries";
import { trackLabel } from "./labels";
import { routes } from "./routes";

/** Program cards → track chips. Used on the home and faculty pages. */
export function BrowsePrograms({ locale, facultyId }: { locale: Locale; facultyId: string }) {
  const faculty = getFaculty(facultyId);
  const tracks = getTracks(facultyId);
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {faculty.programs.map((p) => (
        <ProgramSection
          key={p.id}
          id={p.id}
          title={pick(p.name, locale)}
          description={p.description ? pick(p.description, locale) : undefined}
          tracks={tracks
            .filter((t) => t.program === p.id)
            .map((t) => ({ href: routes.track(locale, facultyId, t.id), label: trackLabel(t), title: pick(t.name, locale), muted: t.status === "archived" }))}
        />
      ))}
    </div>
  );
}
