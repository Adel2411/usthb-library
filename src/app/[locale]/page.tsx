import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/catalog/hero";
import { YearShortcuts } from "@/features/catalog/browse-years";
import { NewThisWeek, ProofLine } from "@/features/catalog/home-proof";
import { pageMetadata } from "@/features/catalog/metadata";
import { HomeTrackPicker } from "@/features/personal/home-track-picker";
import { MyTrackHome } from "@/features/personal/my-track-home";
import { HomeFavorites, HomeRecents } from "@/features/personal/personal-lists";
import { HeroSearch } from "@/features/search/hero-search";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const FACULTY = "informatique"; // single active faculty in the MVP (docs/13-expansion.md)

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/", title: t.meta.pages.home.title, description: t.meta.pages.home.description, absoluteTitle: true });
}

/** One task: search. Personal blocks appear only once they have content. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      {/* Hidden once a track is saved: the student's modules come first (search stays in the header, ⌘K). */}
      <div className="home-hero">
        <Hero title={<>{t.home.title}<br />{t.home.titleLine2}</>} subtitle={t.home.subtitle}>
          <HeroSearch />
          <ProofLine locale={locale} facultyId={FACULTY} t={t} />
        </Hero>
      </div>
      <div className="home-hero flex flex-col gap-8">
        <HomeTrackPicker />
        <YearShortcuts locale={locale} facultyId={FACULTY} label={t.home.yearsLabel} />
      </div>
      <h1 className="home-title-alt sr-only">{`${t.home.title} ${t.home.titleLine2}`}</h1>
      <MyTrackHome />
      <HomeRecents />
      <HomeFavorites />
      <NewThisWeek locale={locale} facultyId={FACULTY} t={t} />
    </>
  );
}
