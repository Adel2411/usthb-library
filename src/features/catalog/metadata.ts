import type { Metadata } from "next";
import { site } from "@/config/site";
import { locales, type Locale } from "@/i18n/config";

// Page-level openGraph replaces the layout one entirely (metadata merges shallowly), so repeat the shared fields.
const ogImage = { url: "/og.png", width: 1200, height: 630, alt: site.name };

/**
 * Per-page metadata: title, description, canonical URL and hreflang alternates.
 * `path` is the locale-less path, e.g. "/informatique/m/acad-thl/".
 */
export function pageMetadata({ locale, path, title, description, index = true }: {
  locale: Locale;
  path: `/${string}`;
  title?: string;
  description?: string;
  index?: boolean;
}): Metadata {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` },
    },
    openGraph: { siteName: site.name, type: "website", images: [ogImage], ...(title ? { title } : {}), ...(description ? { description } : {}), url: `/${locale}${path}`, locale },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
