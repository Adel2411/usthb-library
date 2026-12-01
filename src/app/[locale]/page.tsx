import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/catalog/hero";
import { JsonLd } from "@/components/json-ld";
import { site } from "@/config/site";
import { YearShortcuts } from "@/features/catalog/browse-years";
import { NewThisWeek, ProofLine } from "@/features/catalog/home-proof";
import { pageMetadata } from "@/features/catalog/metadata";
import { HomeEyebrow } from "@/features/personal/home-eyebrow";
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
  const url = `${site.url}/${locale}/`;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", name: site.name, alternateName: t.meta.tagline, url, inLanguage: locale },
            {
              "@type": "WebApplication",
              name: site.name,
              url,
              description: t.meta.description,
              applicationCategory: "EducationalApplication",
              operatingSystem: "Any",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "DZD" },
              author: { "@type": "Person", ...site.author },
              about: { "@type": "CollegeOrUniversity", name: "USTHB", url: "https://www.usthb.dz" },
            },
          ],
        }}
      />
      <Hero
        eyebrow={<HomeEyebrow fallback={t.home.eyebrow} />}
        title={
          <>
            <span className="home-hero">{t.home.title} {t.home.titleLine2}</span>
            <span className="home-title-alt">{t.home.trackTitle}</span>
          </>
        }
      >
        <HeroSearch />
        <ProofLine locale={locale} facultyId={FACULTY} t={t} />
      </Hero>
      <div className="home-hero flex flex-col gap-8">
        <HomeTrackPicker />
        <YearShortcuts locale={locale} facultyId={FACULTY} label={t.home.yearsLabel} />
      </div>
      <MyTrackHome />
      <HomeRecents />
      <HomeFavorites />
      <NewThisWeek locale={locale} facultyId={FACULTY} t={t} />
    </>
  );
}
