import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { YearCard } from "@/components/catalog/year-card";
import { PageHeader } from "@/components/layout/page-header";
import { Notice } from "@/components/ui/notice";
import { Collections } from "@/features/catalog/collections";
import { taughtLabel, trackLabel, yearLabel } from "@/features/catalog/labels";
import { pageMetadata } from "@/features/catalog/metadata";
import { ReportLine } from "@/features/catalog/report-line";
import { routes } from "@/features/catalog/routes";
import { format, pick, plural } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getFaculty, getResourceCount, getTrack, getTrackCollections, staticParams } from "@/lib/content/queries";

export const dynamicParams = false;
export const generateStaticParams = staticParams.tracks;

export async function generateMetadata({ params }: PageProps<"/[locale]/[faculty]/[track]">): Promise<Metadata> {
  const { locale, faculty, track: trackId } = await params;
  const track = getTrack(faculty, trackId);
  if (!isLocale(locale) || !track) return {};
  const t = await getDictionary(locale);
  const name = `${trackLabel(track)} · ${pick(track.name, locale)}`;
  return pageMetadata({ locale, path: `/${faculty}/${trackId}/`, title: name, description: format(t.catalog.trackDescription, { name }) });
}

export default async function TrackPage({ params }: PageProps<"/[locale]/[faculty]/[track]">) {
  const { locale, faculty, track: trackId } = await params;
  const track = getTrack(faculty, trackId);
  if (!isLocale(locale) || !track) notFound();
  const t = await getDictionary(locale);
  const facultyName = pick(getFaculty(faculty).name, locale);
  const department = getFaculty(faculty).departments.find((d) => d.id === track.department);
  const taught = taughtLabel(t.catalog, track);
  const replacement = track.replacedBy ? getTrack(faculty, track.replacedBy) : undefined;

  return (
    <>
      <PageHeader
        crumbs={[{ label: facultyName, href: routes.faculty(locale, faculty) }, { label: t.programs[track.program], href: `${routes.faculty(locale, faculty)}#${track.program}` }, { label: trackLabel(track) }]}
        breadcrumbLabel={t.nav.breadcrumb}
        action={{ href: routes.contribute(locale), label: t.cta.action }}
        title={<><span className="font-mono">{trackLabel(track)}</span> · {pick(track.name, locale)}</>}
      >
        <p className="flex flex-wrap items-center gap-3 text-sm text-fg-muted">
          {department && <span>{pick(department.name, locale)}</span>}
          {track.mode === "distance" && <span>{t.catalog.distance}</span>}
          {track.status === "archived" && <Notice kind="archived">{t.notice.archived}</Notice>}
          {taught && <span>{taught}</span>}
          {replacement && (
            <span>
              {t.catalog.replacedBy}{" "}
              <Link href={routes.track(locale, faculty, replacement.id)} className="text-accent-text hover:underline">{`${trackLabel(replacement)} · ${pick(replacement.name, locale)}`}</Link>
            </span>
          )}
        </p>
      </PageHeader>

      <section aria-labelledby="years" className="flex flex-col gap-3">
        <h2 id="years" className="text-lg text-fg">{t.catalog.years}</h2>
        {track.years.length === 0 ? (
          <p className="text-sm text-fg-muted">{t.catalog.trackNeedsHelp}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {track.years.map((y) => {
              const moduleIds = y.semesters.flatMap((s) => s.moduleIds);
              const resources = moduleIds.reduce((sum, id) => sum + getResourceCount(faculty, id), 0);
              const href = y.inheritedFrom
                ? `${routes.trackYear(locale, faculty, y.inheritedFrom, y.id)}?from=${track.id}`
                : routes.trackYear(locale, faculty, track.id, y.id);
              return (
                <li key={y.id}>
                  <YearCard
                    href={href}
                    label={yearLabel(y.id)}
                    badge={y.inheritedFrom ? t.catalog.commonCore : undefined}
                    meta={`${plural(locale, t.catalog.modules, moduleIds.length)} · ${plural(locale, t.resource.count, resources)}`}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Collections id="track-drives" title={t.catalog.trackDrives} scope={t.collection.wholeTrack} resources={getTrackCollections(faculty, track.id)} locale={locale} t={t} />

      <ReportLine href={routes.report(locale, { track: track.id })} label={t.report.fixLink} />
    </>
  );
}
