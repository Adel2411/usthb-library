import type { Metadata } from "next";
import { ogLocales, site } from "@/config/site";
import { ogKey } from "@/features/og/pages";
import { locales, type Locale } from "@/i18n/config";

// Page-level openGraph replaces the layout one entirely (metadata merges shallowly), so repeat the shared fields.

/**
 * Per-page metadata: title, description, canonical URL and hreflang alternates.
 * `path` is the locale-less path, e.g. "/informatique/m/acad-thl/".
 */
export function pageMetadata({ locale, path, title, description, index = true, absoluteTitle = false }: {
  locale: Locale;
  path: `/${string}`;
  title?: string;
  description?: string;
  index?: boolean;
  /** Use the title as is, without the " · USTHB Library" suffix (home page). */
  absoluteTitle?: boolean;
}): Metadata {
  return {
    ...(title ? { title: absoluteTitle ? { absolute: title } : title } : {}),
    ...(description ? { description } : {}),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` },
    },
    openGraph: { ...openGraphBase(locale), images: [ogImage(locale, ogKey(path), title)], ...(title ? { title } : {}), ...(description ? { description } : {}), url: `/${locale}${path}` },
    twitter: { card: "summary_large_image", ...(title ? { title } : {}), ...(description ? { description } : {}), images: [`/og/${locale}/${ogKey(path)}`] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** Fields every openGraph block repeats (layout and pages), matching Edtly's metadata. */
export function openGraphBase(locale: Locale) {
  return {
    type: "website" as const,
    siteName: site.name,
    locale: ogLocales[locale],
    alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
  };
}

export function ogImage(locale: Locale, key: string, alt?: string) {
  return { url: `/og/${locale}/${key}`, width: 1200, height: 630, alt: alt ?? site.name };
}
