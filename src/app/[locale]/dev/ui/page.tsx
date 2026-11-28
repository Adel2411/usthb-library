import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionCard } from "@/components/catalog/collection-card";
import { ModuleTile } from "@/components/catalog/module-tile";
import { ResourceRow } from "@/components/catalog/resource-row";
import { SemesterSection } from "@/components/catalog/semester-section";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TypeChip } from "@/components/ui/type-chip";
import { YearBadge } from "@/components/ui/year-badge";
import { format, pick, plural } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getModuleResources, getTrackYear } from "@/lib/content/queries";
import { resourceTypes } from "@/lib/content/schemas";

// Internal component gallery for visual review (both themes, both locales). Not linked, not indexed.
export const metadata: Metadata = { title: "UI", robots: { index: false, follow: false } };

export default async function UiGallery({ params }: PageProps<"/[locale]/dev/ui">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const view = getTrackYear("informatique", "licence-acad", "l2");
  const resources = getModuleResources("informatique", "acad-thl");
  const types = (ids: readonly (typeof resourceTypes)[number][]) => ids.map((id) => ({ id, label: t.resource.types[id] }));

  return (
    <>
      <PageHeader
        title="UI gallery"
        breadcrumbLabel={t.nav.breadcrumb}
        crumbs={[{ label: "Informatique", href: `/${locale}/` }, { label: "ACAD", href: `/${locale}/` }, { label: "THL" }]}
        action={{ href: `/${locale}/contribute/`, label: t.cta.action }}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Buttons</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Primary</Button>
          <Button>Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Chips, badges, notices</h2>
        <div className="flex flex-wrap gap-2">
          {types(resourceTypes).map((type) => (
            <TypeChip key={type.id} type={type.id} label={type.label} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <YearBadge year="2024-2025" />
          <Notice kind="unconfirmed">{t.notice.unconfirmed}</Notice>
          <Notice kind="archived">{t.notice.archived}</Notice>
          <Notice kind="reported">{t.notice.reported}</Notice>
        </div>
      </section>

      {view?.collections.map((c) => (
        <CollectionCard
          key={c.id}
          resourceId={c.id}
          title={c.title}
          scope={format(t.collection.wholeYear, { year: "L2 ACAD" })}
          url={c.url}
          academicYear={c.academicYear}
          openLabel={t.resource.open}
          newTabLabel={t.resource.opensInNewTab}
        />
      ))}

      {view?.semesters.map((s) => (
        <SemesterSection key={s.id} id={s.id} title={format(t.semester.label, { n: s.id.slice(1) })} count={String(s.modules.length)}>
          {s.modules.map((m) => {
            const count = getModuleResources("informatique", m.id).length;
            return (
              <li key={m.id}>
                <ModuleTile
                  href={`/${locale}/`}
                  id={m.id}
                  code={m.code}
                  name={pick(m.name, locale)}
                  meta={`L2 ACAD · ${s.id.toUpperCase()}`}
                  countLabel={plural(locale, t.resource.count, count)}
                  empty={count === 0}
                  badge={m.confidence !== "confirmed" ? <Notice kind="unconfirmed">{t.notice.unconfirmed}</Notice> : undefined}
                />
              </li>
            );
          })}
        </SemesterSection>
      ))}

      <section className="flex flex-col">
        <h2 className="mb-2 text-lg">Resources for THL</h2>
        {resources.map((r) => (
          <ResourceRow
            key={r.id}
            resourceId={r.id}
            title={r.title}
            url={r.url}
            types={types(r.types)}
            academicYear={r.academicYear}
            contributor={r.contributor}
            reportedLabel={r.status === "reported" ? t.notice.reported : undefined}
            openLabel={t.resource.open}
            newTabLabel={t.resource.opensInNewTab}
          />
        ))}
      </section>

      <EmptyState title={t.empty.moduleTitle} body={t.empty.moduleBody} action={<ButtonLink href={`/${locale}/contribute/`} variant="primary" size="sm">{t.cta.action}</ButtonLink>} />
    </>
  );
}
