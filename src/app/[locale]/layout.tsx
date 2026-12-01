import { InlineScript } from "@/components/inline-script";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { site } from "@/config/site";
import { ogImage, openGraphBase } from "@/features/catalog/metadata";
import { myTrackScript, themeScript } from "@/features/theme/theme-script";
import { isLocale, localeMeta, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { I18nProvider } from "@/i18n/i18n-provider";
import { fontVariables } from "../fonts";
import "../globals.css";
import { contentSecurityPolicy } from "@/config/csp";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: site.name, template: `%s · ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    authors: [site.author],
    creator: site.author.name,
    category: "education",
    formatDetection: { telephone: false, email: false, address: false },
    appleWebApp: { title: site.name, statusBarStyle: "black-translucent" },
    alternates: { languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}/`])), "x-default": "/en/" } },
    openGraph: { ...openGraphBase(locale), title: site.name, description: t.meta.description, images: [ogImage(locale, "home.png", t.meta.ogImageAlt)] },
    twitter: { card: "summary_large_image", title: site.name, description: t.meta.description, images: [`/og/${locale}/home.png`] },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05080F" },
    { media: "(prefers-color-scheme: light)", color: "#F4F7FB" },
  ],
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const { nav, settings, resource, catalog, search, myTrack, favorites, recents, programs, notice, semester, collection, pwa, empty, error } = t;

  return (
    <html lang={localeMeta[locale].htmlLang} dir={localeMeta[locale].dir} data-theme="dark" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        {contentSecurityPolicy && <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />}
        <InlineScript html={themeScript} />
        <InlineScript html={myTrackScript} />
      </head>
      <body>
        <I18nProvider locale={locale} messages={{ nav, settings, resource, catalog, search, myTrack, favorites, recents, programs, notice, semester, collection, pwa, empty, error }}>
          <AppShell locale={locale} t={t}>
            {children}
          </AppShell>
        </I18nProvider>
      </body>
    </html>
  );
}
