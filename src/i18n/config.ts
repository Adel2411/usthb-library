// Locale configuration. Source of truth for supported locales: src/lib/content/schemas.ts.
import { locales, type Locale } from "@/lib/content/schemas";

export { locales, type Locale };
export const defaultLocale: Locale = "en"; // English first (docs/15-ux-research.md D6)

export const localeMeta: Record<Locale, { label: string; dir: "ltr" | "rtl"; htmlLang: string }> = {
  fr: { label: "Français", dir: "ltr", htmlLang: "fr" },
  en: { label: "English", dir: "ltr", htmlLang: "en" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
