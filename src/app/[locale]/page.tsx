import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/catalog/hero";
import { YearShortcuts } from "@/features/catalog/browse-years";
import { pageMetadata } from "@/features/catalog/metadata";
import { MyTrackHome } from "@/features/personal/my-track-home";
import { HomeFavorites, HomeRecents } from "@/features/personal/personal-lists";
import { HeroSearch } from "@/features/search/hero-search";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const FACULTY = "informatique"; // single active faculty in the MVP (docs/13-expansion.md)

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({ locale, path: "/" });
}

/** One task: search. Personal blocks appear only once they have content (docs/15-ux-research.md D1). */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <Hero title={<>{t.home.title}<br />{t.home.titleLine2}</>} subtitle={t.home.subtitle}>
        <HeroSearch />
        <YearShortcuts locale={locale} facultyId={FACULTY} label={t.home.yearsLabel} />
      </Hero>
      <MyTrackHome />
      <HomeRecents />
      <HomeFavorites />
    </>
  );
}
