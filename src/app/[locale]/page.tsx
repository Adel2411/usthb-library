import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { BrowsePrograms } from "@/features/catalog/browse-programs";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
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
      <section className="relative flex flex-col gap-4 overflow-hidden rounded-xl border border-line bg-surface bg-[linear-gradient(180deg,rgb(255_255_255/0.05),rgb(255_255_255/0.015))] p-6 shadow-inset md:p-8">
        <h1 className="max-w-[18ch] text-2xl text-fg lg:text-3xl">{t.home.title}</h1>
        <p className="text-sm text-fg-muted">{t.home.subtitle}</p>
        {/* Search input arrives in Phase 4; meanwhile, examples link straight to modules. */}
        <p className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
          {t.home.examples}
          {examples.map((e) => (
            <Link key={e.module} href={routes.module(locale, FACULTY, e.module)} className="rounded-sm border border-line px-2 py-1 font-mono text-fg-muted hover:border-line-strong hover:text-fg">
              {e.code}
            </Link>
          ))}
        </p>
      </section>

      <section aria-labelledby="browse-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="browse-title" className="text-lg text-fg">{t.home.browseTitle}</h2>
          <p className="text-sm text-fg-muted">{t.home.browseBody}</p>
        </div>
        <BrowsePrograms locale={locale} facultyId={FACULTY} />
      </section>

      <section className="flex flex-col items-start gap-3 rounded-lg border border-line bg-surface-2 p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-base text-fg">{t.home.contributeTitle}</h2>
          <p className="text-sm text-fg-muted">{t.home.contributeBody}</p>
        </div>
        <ButtonLink href={routes.contribute(locale)} variant="primary">{t.cta.action}</ButtonLink>
      </section>
    </>
  );
}
