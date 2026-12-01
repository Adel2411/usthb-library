import { ModuleTile } from "@/components/catalog/module-tile";
import { SemesterSection } from "@/components/catalog/semester-section";
import { Notice } from "@/components/ui/notice";
import { format, pick, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Module } from "@/lib/content/model";
import type { SemesterId } from "@/lib/content/schemas";
import { getResourceCount } from "@/lib/content/queries";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { semesterNumber } from "./labels";
import { routes } from "./routes";

export function ModuleGrid({ locale, facultyId, semester, title, context, modules, t }: {
  locale: Locale;
  facultyId: string;
  semester: SemesterId;
  title?: string;
  /** e.g. "L2 ACAD" — shown under each tile with the semester. */
  context: string;
  modules: Module[];
  t: Dictionary;
}) {
  if (modules.length === 0) return null;
  return (
    <SemesterSection
      id={`${semester}${title ? "-archived" : ""}`}
      title={title ?? format(t.semester.label, { n: semesterNumber(semester) })}
      count={plural(locale, t.catalog.modules, modules.length)}
    >
      {modules.map((m) => {
        const count = getResourceCount(facultyId, m.id);
        return (
          <li key={m.id}>
            <ModuleTile
              href={routes.module(locale, facultyId, m.id)}
              id={m.id}
              code={m.code}
              name={pick(m.name, locale)}
              meta={`${context} · ${semester.toUpperCase()}`}
              count={count} countLabel={plural(locale, t.resource.count, count)}
              empty={count === 0}
              badge={m.confidence !== "confirmed" ? <Notice kind="unconfirmed">{t.notice.unconfirmed}</Notice> : undefined}
              action={<FavoriteButton kind="modules" id={m.id} label={m.code} />}
            />
          </li>
        );
      })}
    </SemesterSection>
  );
}
