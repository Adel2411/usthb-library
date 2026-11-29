import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { ReportForm } from "@/features/contribute/report-form";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[locale]/report">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/report/", title: t.report.title, description: t.report.intro, index: false });
}

export default async function ReportPage({ params }: PageProps<"/[locale]/report">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <PageHeader crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: t.report.title }]} breadcrumbLabel={t.nav.breadcrumb} title={t.report.title}>
        <p className="max-w-prose text-sm text-fg-muted">{t.report.intro}</p>
      </PageHeader>
      <Suspense>
        <ReportForm t={t.report} />
      </Suspense>
    </>
  );
}
