import { z } from "zod";
import { storedValue } from "@/lib/storage";

export const ThemePreference = z.enum(["dark", "light", "system"]);
export type ThemePreference = z.infer<typeof ThemePreference>;

export const themePreference = storedValue("theme", ThemePreference, "dark");

/** Resolve a preference to the attribute value set on <html data-theme>. */
export function resolveTheme(preference: ThemePreference): "dark" | "light" {
  if (preference !== "system") return preference;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applyTheme(preference: ThemePreference) {
  document.documentElement.dataset.theme = resolveTheme(preference);
}
