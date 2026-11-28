import { z } from "zod";
import { storedValue } from "@/lib/storage";

/** Two themes only: dark (default) and light. docs/15-ux-research.md D3. */
export const Theme = z.enum(["dark", "light"]);
export type Theme = z.infer<typeof Theme>;

export const themePreference = storedValue("theme", Theme, "dark");

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}
