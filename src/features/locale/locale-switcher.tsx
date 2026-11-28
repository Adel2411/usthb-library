"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { z } from "zod";
import { locales, localeMeta, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/i18n-provider";
import { storedValue } from "@/lib/storage";

export const localePreference = storedValue("locale", z.enum(locales), "fr");

/** Swap the leading /{locale}/ segment of the current path. */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const [, , ...rest] = pathname.split("/");
  return `/${locale}/${rest.join("/")}`;
}

export function LocaleSwitcher() {
  const { locale: current, messages } = useI18n();
  const pathname = usePathname();

  return (
    <nav aria-label={messages.locale.label} className="inline-flex gap-0.5 rounded-md border border-line bg-surface p-0.5">
      {locales.map((locale) => (
        <Link
          key={locale}
          href={switchLocalePath(pathname, locale)}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === current ? "true" : undefined}
          title={localeMeta[locale].label}
          onClick={() => localePreference.write(locale)}
          className="flex h-8 min-w-9 items-center justify-center rounded-sm px-2 font-mono text-xs uppercase text-fg-subtle transition-colors duration-150 hover:text-fg aria-[current]:bg-surface-3 aria-[current]:text-fg"
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
