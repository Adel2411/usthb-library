import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { site } from "@/config/site";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { genericContribute } from "@/features/contribute/contribute-action";
import { pick } from "@/i18n/format";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getFaculty } from "@/lib/content/queries";
import { withBase } from "@/lib/base-path";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/about/", title: t.meta.pages.about.title, description: t.meta.pages.about.description });
}

const section = "flex flex-col gap-2";
const h2 = "text-lg text-fg";
const p = "text-sm text-fg-muted";
const a = "text-sm text-accent-text underline underline-offset-4 hover:decoration-2";

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const ab = t.about;

  return (
    <>
      <PageHeader crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: ab.title }]} breadcrumbLabel={t.nav.breadcrumb} action={{ ...genericContribute(locale), label: t.cta.action }} title={ab.title}>
        <p className={`${p} max-w-prose`}>{ab.intro}</p>
      </PageHeader>

      <section className={section}>
        <h2 className={h2}>{ab.howTitle}</h2>
        <ul className="flex list-disc flex-col gap-1.5 ps-5 text-sm text-fg-muted">{ab.how.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      <section className={section}>
        <h2 className={h2}>{ab.privacyTitle}</h2>
        <p className={p}>{ab.privacy}</p>
      </section>

      <section className={section}>
        <h2 className={h2}>{ab.officialTitle}</h2>
        <ul className="flex flex-col gap-1.5">
          {getFaculty("informatique").links.map((l) => (
            <li key={l.url}><a className={a} href={l.url} target="_blank" rel="noopener noreferrer">{pick(l.label, locale)}</a></li>
          ))}
        </ul>
      </section>

      <section className={section}>
        <h2 className={h2}>{ab.takedownTitle}</h2>
        <p className={p}>{ab.takedown}</p>
        <a className={a} href={`${site.repository}/issues/new`} target="_blank" rel="noopener noreferrer">{ab.takedownLink}</a>
      </section>

      <section className={section}>
        <h2 className={h2}>{ab.sourceTitle}</h2>
        <p className={p}>{ab.source} <a className={a} href={site.repository} target="_blank" rel="noopener noreferrer">GitHub</a></p>
      </section>

      <section className="flex items-center gap-4 rounded-lg border border-line p-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG under the base path */}
        <img src={withBase("/brand/usthb-logo.svg")} alt="USTHB" width={48} height={46} className="h-12 w-auto" />
        <p className="flex flex-col gap-1 text-xs text-fg-subtle">
          <span>{ab.disclaimer}</span>
          {/* Quiet author credit, same weight as the disclaimer. */}
          <span>
            {ab.madeBy}{" "}
            <a href="https://adel2411.github.io/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fg-muted">Adel HB</a>
          </span>
        </p>
      </section>
    </>
  );
}
