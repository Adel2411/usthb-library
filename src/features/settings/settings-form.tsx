"use client";

import { Check, Moon, Sun } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { switchLocalePath, localePreference } from "@/features/locale/locale";
import { applyTheme, Theme, themePreference } from "@/features/theme/theme";
import { localeMeta, locales } from "@/i18n/config";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";

const option =
  "relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-[var(--glass)] px-4 text-base text-fg-muted shadow-[inset_0_0_0_1px_var(--hairline)] transition-colors duration-150 has-checked:shadow-[inset_0_0_0_2px_var(--brand)] has-checked:text-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus";

/** Theme and language, set once. Radio buttons: native semantics and keyboard support. */
export function SettingsForm({ compact = false }: { compact?: boolean }) {
  const { locale, messages } = useI18n();
  const t = messages.settings;
  const theme = useStoredValue(themePreference);
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className={compact ? "flex flex-col gap-5" : "flex flex-col gap-8"}>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium text-fg-muted">{t.theme}</legend>
        <div className="grid grid-cols-2 gap-2">
          {Theme.options.map((value) => (
            <label key={value} className={option}>
              <input
                type="radio"
                name="theme"
                value={value}
                checked={theme === value}
                onChange={() => {
                  themePreference.write(value);
                  applyTheme(value);
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {value === "dark" ? <Moon aria-hidden className="size-5" strokeWidth={1.75} /> : <Sun aria-hidden className="size-5" strokeWidth={1.75} />}
              <span className="flex-1">{t[value]}</span>
              {theme === value && <Check aria-hidden className="size-5 text-accent-text" />}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium text-fg-muted">{t.language}</legend>
        <div className="grid grid-cols-2 gap-2">
          {locales.map((value) => (
            <label key={value} className={option} lang={value}>
              <input
                type="radio"
                name="language"
                value={value}
                checked={locale === value}
                onChange={() => {
                  localePreference.write(value);
                  router.push(switchLocalePath(pathname, value));
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="w-7 font-mono text-sm uppercase">{value}</span>
              <span className="flex-1">{localeMeta[value].label}</span>
              {locale === value && <Check aria-hidden className="size-5 text-accent-text" />}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
