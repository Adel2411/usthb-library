import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Collections } from "@/features/catalog/collections";
import { FromTrackNote } from "@/features/catalog/from-track-note";
import { taughtLabel, trackLabel, trackYearLabel } from "@/features/catalog/labels";
import { pageMetadata } from "@/features/catalog/metadata";
import { ModuleGrid } from "@/features/catalog/module-grid";
import { ReportLine } from "@/features/catalog/report-line";
import { SemesterSwitch } from "@/features/catalog/semester-switch";
import { semesterNumber } from "@/features/catalog/labels";
import { routes } from "@/features/catalog/routes";
import { SetMyTrackButton } from "@/features/personal/set-my-track-button";
import { trackYearContribute } from "@/features/contribute/contribute-action";
import { format, pick } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getFaculty, getResourceCount, getTrackYear, getTracks, staticParams } from "@/lib/content/queries";
import { YearId } from "@/lib/content/schemas";

export const dynamicParams = false;
export const generateStaticParams = staticParams.trackYears;

function load(faculty: string, trackId: string, year: string) {
  const parsed = YearId.safeParse(year);
  return parsed.success ? getTrackYear(faculty, trackId, parsed.data) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[faculty]/[track]/[year]">): Promise<Metadata> {
  const { locale, faculty, track: trackId, year } = await params;
  const view = load(faculty, trackId, year);
  if (!isLocale(locale) || !view) return {};
  const t = await getDictionary(locale);
  const name = `${trackYearLabel(view.track, view.year.id)} · ${pick(view.track.name, locale)}`;
  return pageMetadata({ locale, path: `/${faculty}/${trackId}/${year}/`, title: name, description: format(t.catalog.trackDescription, { name }) });
}

export default async function TrackYearPage({ params }: PageProps<"/[locale]/[faculty]/[track]/[year]">) {
  const { locale, faculty, track: trackId, year } = await params;
  const view = load(faculty, trackId, year);
  if (!isLocale(locale) || !view) notFound();
  const t = await getDictionary(locale);
  const { track } = view;
  const label = trackYearLabel(track, view.year.id);
  const taught = taughtLabel(t.catalog, view.year);

  // Tracks that inherit this year (e.g. ACAD and ISIL share L1): targets for the "back to" link.
  const inheritors = getTracks(faculty)
    .filter((other) => other.years.some((y) => y.id === view.year.id && y.inheritedFrom === track.id))
    .map((other) => ({ id: other.id, label: trackLabel(other), href: routes.track(locale, faculty, other.id) }));

  const active = view.semesters.map((s) => ({ ...s, modules: s.modules.filter((m) => m.status === "active") }));
  const archived = view.semesters.flatMap((s) => s.modules.filter((m) => m.status === "archived").map((m) => ({ m, s: s.id })));
  const total = view.semesters.flatMap((s) => s.modules).reduce((sum, m) => sum + getResourceCount(faculty, m.id), 0);

  return (
    <>
      <PageHeader
        title={<><span className="font-mono">{label}</span> · {pick(track.name, locale)}</>}
        action={{ ...trackYearContribute(locale, track, view.year.id), label: t.cta.action }}
        breadcrumbLabel={t.nav.breadcrumb}
        crumbs={[
          { label: pick(getFaculty(faculty).name, locale), href: routes.faculty(locale, faculty) },
          { label: trackLabel(track), href: routes.track(locale, faculty, track.id) },
          { label: view.year.id.toUpperCase() },
        ]}
      >
        {taught && <p className="text-sm text-fg-muted">{taught}</p>}
        <div><SetMyTrackButton faculty={faculty} track={track.id} year={view.year.id} /></div>
        {inheritors.length > 0 && (
          <Suspense>
            <FromTrackNote tracks={inheritors} />
          </Suspense>
        )}
        {total === 0 && view.collections.length === 0 && <p className="text-sm text-fg-muted">{t.catalog.trackNeedsHelp}</p>}
      </PageHeader>

      <SemesterSwitch
        semesters={active
          .filter((sem) => sem.modules.length > 0)
          .map((sem) => ({
            id: sem.id,
            label: format(t.semester.label, { n: semesterNumber(sem.id) }),
            panel: <ModuleGrid locale={locale} facultyId={faculty} semester={sem.id} context={label} modules={sem.modules} t={t} />,
          }))}
      />

      <Collections id="year-drives" title={t.catalog.fullYearDrives} scope={format(t.collection.wholeYear, { year: label })} resources={view.collections} locale={locale} t={t} />

      {archived.length > 0 && archived[0] && (
        <ModuleGrid locale={locale} facultyId={faculty} semester={archived[0].s} title={t.catalog.archivedSection} context={label} modules={archived.map((a) => a.m)} t={t} />
      )}

      <ReportLine href={routes.report(locale, { track: track.id, year: view.year.id })} label={t.report.missingLink} />
    </>
  );
}
