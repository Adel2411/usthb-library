import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { pageMetadata } from "@/features/catalog/metadata";
import { routes } from "@/features/catalog/routes";
import { genericContribute } from "@/features/contribute/contribute-action";
import { SettingsForm } from "@/features/settings/settings-form";
import { MyTrackSetting } from "@/features/settings/my-track-setting";
import { InstallCard } from "@/features/pwa/install-card";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return pageMetadata({ locale, path: "/settings/", title: t.settings.title, index: false });
}

export default async function SettingsPage({ params }: PageProps<"/[locale]/settings">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <PageHeader
        crumbs={[{ label: t.nav.home, href: routes.home(locale) }, { label: t.settings.title }]}
        breadcrumbLabel={t.nav.breadcrumb}
        action={{ ...genericContribute(locale), label: t.cta.action }}
        title={t.settings.title}
      />
      <MyTrackSetting />
      <SettingsForm />
      <InstallCard />
      <Link href={routes.about(locale)} className="text-sm text-accent-text underline underline-offset-4">{t.nav.about}</Link>
    </>
  );
}
