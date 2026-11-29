import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { BrowseYears } from "@/features/catalog/browse-years";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { genericContribute } from "@/features/contribute/contribute-action";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const FACULTY = "informatique";

export async function generateMetadata({ params }: PageProps<"/[locale]/browse">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/browse/", title: t.meta.pages.browse.title, description: t.meta.pages.browse.description });
}

export default async function BrowsePage({ params }: PageProps<"/[locale]/browse">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <PageHeader
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: t.browse.title }]}
        breadcrumbLabel={t.nav.breadcrumb}
        action={{ ...genericContribute(locale), label: t.cta.action }}
        title={t.browse.title}
      >
        <p className="text-sm text-fg-muted">{t.browse.body}</p>
      </PageHeader>
      <BrowseYears locale={locale} facultyId={FACULTY} t={t} />
    </>
  );
}
