"use client";

import { createContext, use, type ReactNode } from "react";
import type { Locale } from "./config";
import type { Dictionary } from "./get-dictionary";

/** Dictionary groups available to Client Components (keep small: it ships to the browser). */
export type ClientMessages = Pick<Dictionary, "nav" | "theme" | "locale" | "resource" | "catalog" | "search" | "myTrack" | "favorites" | "recents" | "programs" | "notice" | "semester" | "collection" | "pwa" | "empty" | "error">;

const I18nContext = createContext<{ locale: Locale; messages: ClientMessages } | null>(null);

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: ClientMessages; children: ReactNode }) {
  return <I18nContext value={{ locale, messages }}>{children}</I18nContext>;
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
