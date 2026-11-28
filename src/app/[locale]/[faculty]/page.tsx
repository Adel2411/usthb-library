import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { BrowsePrograms } from "@/features/catalog/browse-programs";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { format, pick } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getFaculty, staticParams } from "@/lib/content/queries";

export const dynamicParams = false;
export const generateStaticParams = staticParams.faculties;

export async function generateMetadata({ params }: PageProps<"/[locale]/[faculty]">): Promise<Metadata> {
  const { locale, faculty } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  const name = pick(getFaculty(faculty).name, locale);
  return pageMetadata({ locale, path: `/${faculty}/`, title: name, description: format(t.catalog.facultyDescription, { name }) });
}

export default async function FacultyPage({ params }: PageProps<"/[locale]/[faculty]">) {
  const { locale, faculty } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <PageHeader
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: pick(getFaculty(faculty).name, locale) }]}
        breadcrumbLabel={t.nav.breadcrumb}
        action={{ href: routes.contribute(locale), label: t.cta.action }}
        title={pick(getFaculty(faculty).name, locale)}
      >
        <p className="text-sm text-fg-muted">{t.home.browseBody}</p>
      </PageHeader>
      <BrowsePrograms locale={locale} facultyId={faculty} t={t} />
    </>
  );
}
