import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ExternalButton } from "@/components/ui/button";
import { pageMetadata } from "@/features/catalog/metadata";
import { genericContribute } from "@/features/contribute/contribute-action";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { routes } from "@/features/catalog/routes";

export async function generateMetadata({ params }: PageProps<"/[locale]/contribute">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/contribute/", title: t.contribute.title, description: t.contribute.intro });
}

const section = "flex flex-col gap-2";
const h2 = "text-lg text-fg";
const p = "text-sm text-fg-muted";

export default async function ContributePage({ params }: PageProps<"/[locale]/contribute">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const c = t.contribute;
  const form = genericContribute(locale);

  return (
    <>
      <PageHeader crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: c.title }]} breadcrumbLabel={t.nav.breadcrumb} action={{ ...form, label: t.cta.action }} title={c.title}>
        <p className={`${p} max-w-prose`}>{c.intro}</p>
      </PageHeader>

      <div className="flex flex-col items-start gap-2 rounded-xl border border-line bg-surface p-5 shadow-inset">
        {form.external ? (
          <ExternalButton href={form.href} variant="primary" size="lg">{c.open}</ExternalButton>
        ) : (
          <p className={p}>{c.notReady}</p>
        )}
      </div>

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
      </section>

      <section className={section}>
        <h2 className={h2}>{c.moderationTitle}</h2>
        <p className={p}>{c.moderation}</p>
      </section>
    </>
  );
}
