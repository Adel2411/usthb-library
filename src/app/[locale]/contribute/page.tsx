import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Suspense } from "react";
import { pageMetadata } from "@/features/catalog/metadata";
import { ContributeForm } from "@/features/contribute/contribute-form";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { routes } from "@/features/catalog/routes";

export async function generateMetadata({ params }: PageProps<"/[locale]/contribute">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/contribute/", title: t.meta.pages.contribute.title, description: t.meta.pages.contribute.description });
}

const section = "flex flex-col gap-2";
const h2 = "text-lg text-fg";
const p = "text-sm text-fg-muted";

export default async function ContributePage({ params }: PageProps<"/[locale]/contribute">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const c = t.contribute;

  return (
    <>
      <PageHeader crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: c.title }]} breadcrumbLabel={t.nav.breadcrumb} title={c.title}>
        <p className={`${p} max-w-prose`}>{c.intro}</p>
      </PageHeader>

      <Suspense>
        <ContributeForm t={c.form} />
      </Suspense>

      <section className={section}>
        <h2 className={h2}>{c.stepsTitle}</h2>
        <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm text-fg-muted">
          {c.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className={section}>
        <h2 className={h2}>{c.sharingTitle}</h2>
        <p className={p}>{c.sharing}</p>
      </section>

      <section className={section}>
        <h2 className={h2}>{c.rulesTitle}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <ul className="flex flex-col gap-1.5 rounded-lg border border-line p-4 text-sm text-fg-muted">
            {c.do.map((s) => <li key={s} className="before:me-2 before:text-success before:content-['✓']">{s}</li>)}
          </ul>
          <ul className="flex flex-col gap-1.5 rounded-lg border border-line p-4 text-sm text-fg-muted">
            {c.dont.map((s) => <li key={s} className="before:me-2 before:text-danger before:content-['✕']">{s}</li>)}
          </ul>
        </div>
      </section>

      <section id="report" className={`${section} scroll-mt-20`}>
        <h2 className={h2}>{c.reportTitle}</h2>
        <p className={p}>{c.report}</p>
        <p className={p}>{c.catalogReport} <Link href={routes.report(locale)} className="text-accent-text underline underline-offset-4 hover:no-underline">{t.report.catalogTitle}</Link></p>
      </section>

      <section className={section}>
        <h2 className={h2}>{c.moderationTitle}</h2>
        <p className={p}>{c.moderation}</p>
      </section>
    </>
  );
}
