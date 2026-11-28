import { z } from "zod";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { storedValue } from "@/lib/storage";

export const localePreference = storedValue("locale", z.enum(locales), defaultLocale);

/** Swap the leading /{locale}/ segment of a path. */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const [, , ...rest] = pathname.split("/");
  return `/${locale}/${rest.join("/")}`;
}
