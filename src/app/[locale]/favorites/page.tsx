import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { FavoritesView } from "@/features/personal/personal-lists";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[locale]/favorites">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/favorites/", title: t.favorites.title, index: false });
}

export default async function FavoritesPage({ params }: PageProps<"/[locale]/favorites">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <PageHeader
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: t.favorites.title }]}
        breadcrumbLabel={t.nav.breadcrumb}
        action={{ href: routes.contribute(locale), label: t.cta.action }}
        title={t.favorites.title}
      />
      <FavoritesView />
    </>
  );
}
