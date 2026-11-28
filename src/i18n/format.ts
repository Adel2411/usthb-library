// Tiny message helpers: placeholders and plurals. No ICU runtime.
import type { Locale } from "./config";
import type { LocalizedText } from "@/lib/content/schemas";

export function format(message: string, values: Record<string, string | number>): string {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export type PluralMessage = { zero?: string; one: string; other: string };

export function plural(locale: Locale, message: PluralMessage, count: number): string {
  if (count === 0 && message.zero) return format(message.zero, { count });
  const rule = new Intl.PluralRules(locale).select(count);
  return format(rule === "one" ? message.one : message.other, { count });
}

/** Localized content text with fallback: requested locale → fr → en. */
export function pick(text: LocalizedText, locale: Locale): string {
  return (locale === "en" ? text.en : undefined) ?? text.fr;
}
