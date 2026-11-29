// Single source of truth for catalog URLs (all with trailing slash, matching trailingSlash: true).
import type { Locale } from "@/i18n/config";

export const routes = {
  home: (locale: Locale) => `/${locale}/`,
  faculty: (locale: Locale, faculty: string) => `/${locale}/${faculty}/`,
  track: (locale: Locale, faculty: string, track: string) => `/${locale}/${faculty}/${track}/`,
  trackYear: (locale: Locale, faculty: string, track: string, year: string) => `/${locale}/${faculty}/${track}/${year}/`,
  module: (locale: Locale, faculty: string, module: string) => `/${locale}/${faculty}/m/${module}/`,
  contribute: (locale: Locale, query?: Record<string, string>) => `/${locale}/contribute/${query ? `?${new URLSearchParams(query)}` : ""}`,
  report: (locale: Locale, query?: Record<string, string>) => `/${locale}/report/${query ? `?${new URLSearchParams(query)}` : ""}`,
  browse: (locale: Locale, year?: string) => `/${locale}/browse/${year ? `#${year}` : ""}`,
  about: (locale: Locale) => `/${locale}/about/`,
} as const;
