import { JsonLd } from "@/components/json-ld";
import { site } from "@/config/site";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Collections } from "@/features/catalog/collections";
import { taughtLabel, trackLabel, trackYearLabel } from "@/features/catalog/labels";
import { pageMetadata } from "@/features/catalog/metadata";
import { ReportLine } from "@/features/catalog/report-line";
import { fromResource } from "@/features/catalog/resource-item";
import { ResourceList } from "@/features/catalog/resource-list";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { moduleContribute } from "@/features/contribute/contribute-action";
import { routes } from "@/features/catalog/routes";
import { format, pick, plural } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getFaculty, getModule, getModuleResources, getTrack, getTrackYear, staticParams } from "@/lib/content/queries";

export const dynamicParams = false;
export const generateStaticParams = staticParams.modules;

function slotLabels(faculty: string, moduleId: string) {
  const mod = getModule(faculty, moduleId);
  return (mod?.slots ?? []).flatMap((slot) => {
    const track = getTrack(faculty, slot.trackId);
    return track ? [{ slot, track, label: `${trackYearLabel(track, slot.yearId)} · ${slot.semesterId.toUpperCase()}` }] : [];
  });
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[faculty]/m/[module]">): Promise<Metadata> {
  const { locale, faculty, module: moduleId } = await params;
  const mod = getModule(faculty, moduleId);
  if (!isLocale(locale) || !mod) return {};
  const t = await getDictionary(locale);
  const name = pick(mod.name, locale);
  const context = slotLabels(faculty, moduleId)[0]?.label ?? "";
  return pageMetadata({
    locale,
    path: `/${faculty}/m/${moduleId}/`,
    title: `${mod.code}: ${name}${context ? ` · ${context.split(" · ")[0]}` : ""}`,
    description: format(t.catalog.moduleDescription, { name, context: context.split(" · ")[0] ?? "" }),
  });
}

export default async function ModulePage({ params }: PageProps<"/[locale]/[faculty]/m/[module]">) {
  const { locale, faculty, module: moduleId } = await params;
  const mod = getModule(faculty, moduleId);
  if (!isLocale(locale) || !mod) notFound();
  const t = await getDictionary(locale);
  const name = pick(mod.name, locale);
  const slots = slotLabels(faculty, moduleId);
  const taught = taughtLabel(t.catalog, mod);
  const replacement = mod.replacedBy ? getModule(faculty, mod.replacedBy) : undefined;
  const primary = slots[0];
  const resources = getModuleResources(faculty, moduleId);
  const contribute = moduleContribute(locale, mod);
  const addButton = (
    <ButtonLink href={contribute.href} variant="primary" size="sm">{t.cta.action}</ButtonLink>
  );
  const newest = resources.reduce((max, r) => (r.addedAt > max ? r.addedAt : max), "");
  const latest = newest ? new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(new Date(newest)) : null;
  const yearDrives = primary ? (getTrackYear(faculty, primary.track.id, primary.slot.yearId)?.collections ?? []) : [];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${mod.code}: ${name}`,
          url: `${site.url}/${locale}/${faculty}/m/${moduleId}/`,
          inLanguage: locale,
          ...(newest ? { dateModified: newest } : {}),
          numberOfItems: resources.length,
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          about: { "@type": "Course", name, courseCode: mod.code, provider: { "@type": "CollegeOrUniversity", name: "USTHB", url: "https://www.usthb.dz" } },
        }}
      />
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="tile-face grid min-h-20 min-w-28 place-items-center rounded-2xl px-5 font-mono text-[2.5rem] tracking-[-0.04em] text-fg">{mod.code}</span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-[1.75rem] leading-tight">{name}</span>
              <span className="font-sans text-sm font-normal tracking-normal text-fg-muted">{[primary?.label, plural(locale, t.catalog.drives, resources.length), latest ? format(t.catalog.added, { date: latest }) : null].filter(Boolean).join(" · ")}</span>
            </span>
          </span>
        }
        breadcrumbLabel={t.nav.breadcrumb}
        crumbs={[
          { label: pick(getFaculty(faculty).name, locale), href: routes.faculty(locale, faculty) },
          ...(primary
            ? [
                { label: trackLabel(primary.track), href: routes.track(locale, faculty, primary.track.id) },
                { label: primary.slot.yearId.toUpperCase(), href: routes.trackYear(locale, faculty, primary.track.id, primary.slot.yearId) },
              ]
            : []),
          { label: mod.code },
        ]}
        action={{ ...contribute, label: t.cta.action }}
      >
        <div className="flex flex-wrap gap-2">
          <FavoriteButton kind="modules" id={mod.id} label={mod.code} withLabel />
          {/* Phones only: the page bar hides its primary action below md. */}
          <ButtonLink href={contribute.href} variant="secondary" size="sm" className="md:hidden">
            <Plus aria-hidden />
            {t.cta.addDrive}
          </ButtonLink>
        </div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
          {slots.length > 1 && (
            <span>
              {t.catalog.alsoIn}{" "}
              {slots.slice(1).map((s, i) => (
                <span key={s.label}>
                  {i > 0 && ", "}
                  <Link href={routes.trackYear(locale, faculty, s.track.id, s.slot.yearId)} className="text-accent-text hover:underline">{s.label}</Link>
                </span>
              ))}
            </span>
          )}
          {mod.confidence !== "confirmed" && <Notice kind="unconfirmed">{t.notice.unconfirmed}</Notice>}
          {mod.status === "archived" && <Notice kind="archived">{t.notice.archived}</Notice>}
          {taught && <span>{taught}</span>}
          {replacement && (
            <span>
              {t.catalog.replacedBy}{" "}
              <Link href={routes.module(locale, faculty, replacement.id)} className="text-accent-text hover:underline">{`${replacement.code} · ${pick(replacement.name, locale)}`}</Link>
            </span>
          )}
          {mod.formerNames.map((f) => (
            <span key={f.until}>{format(t.catalog.formerly, { name: `${f.code ? `${f.code} · ` : ""}${pick(f.name, locale)}`, until: f.until })}</span>
          ))}
        </p>
      </PageHeader>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
      {resources.length === 0 ? (
        <EmptyState
          title={t.empty.moduleTitle}
          body={t.empty.moduleBody}
          action={addButton}
        />
      ) : (
        <ResourceList resources={resources.map(fromResource)} />
      )}

      {primary && (
        <Collections
          id="year-drives"
          title={t.catalog.fullYearDrives}
          scope={format(t.collection.wholeYear, { year: trackYearLabel(primary.track, primary.slot.yearId) })}
          resources={yearDrives}
          locale={locale}
          t={t}
        />
      )}
      </div>

      <ReportLine href={routes.report(locale, { module: mod.id })} label={t.report.fixLink} note={t.catalog.communityNote} />
    </>
  );
}
