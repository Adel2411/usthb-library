import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero } from "@/components/catalog/hero";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";
import { BrowsePrograms } from "@/features/catalog/browse-programs";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { HomeFavorites, HomeRecents } from "@/features/personal/personal-lists";
import { MyTrackHome } from "@/features/personal/my-track-home";
import { HeroSearch } from "@/features/search/hero-search";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const FACULTY = "informatique"; // single active faculty in the MVP (docs/13-expansion.md)
const examples = [
  { code: "THL", module: "acad-thl" },
  { code: "ALGO2", module: "l1-algo2" },
  { code: "BDD", module: "acad-bdd" },
  { code: "META.H", module: "sii-metaheuristiques" },
] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({ locale, path: "/" });
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);

  return (
    <>
      <PageHeader crumbs={[{ label: t.nav.home }]} breadcrumbLabel={t.nav.breadcrumb} action={{ href: routes.contribute(locale), label: t.cta.action }} />

      <Hero title={<>{t.home.title}<br />{t.home.titleLine2}</>} subtitle={t.home.subtitle}>
        <HeroSearch />
        <p className="flex flex-wrap items-center gap-2 pt-1 text-xs text-fg-subtle">
          {t.home.examples}
          {examples.map((e) => (
            <Link key={e.module} href={routes.module(locale, FACULTY, e.module)} className="rounded-sm border border-line bg-surface/60 px-2 py-1 font-mono text-fg-muted hover:border-line-strong hover:text-fg">
              {e.code}
            </Link>
          ))}
        </p>
      </Hero>

      <MyTrackHome />
      <HomeRecents />
      <HomeFavorites />

      <BrowsePrograms locale={locale} facultyId={FACULTY} t={t} />

      <section className="flex flex-col items-start gap-3 rounded-lg border border-line bg-surface p-5 shadow-inset md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-base text-fg">{t.home.contributeTitle}</h2>
          <p className="text-sm text-fg-muted">{t.home.contributeBody}</p>
        </div>
        <ButtonLink href={routes.contribute(locale)} variant="primary">{t.cta.action}</ButtonLink>
      </section>
    </>
  );
}
