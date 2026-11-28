"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import { applyTheme, ThemePreference, themePreference } from "./theme";

const options = [
  { value: "dark", Icon: Moon },
  { value: "light", Icon: Sun },
  { value: "system", Icon: Monitor },
] as const;

export function ThemeToggle() {
  const { messages } = useI18n();
  const preference = useStoredValue(themePreference);

  // Follow OS changes while "system" is selected.
  useEffect(() => {
    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  return (
    <ToggleGroup
      aria-label={messages.theme.label}
      value={[preference]}
      onValueChange={(values) => {
        const next = ThemePreference.safeParse(values[0]);
        if (!next.success) return; // ignore un-pressing the active option
        themePreference.write(next.data);
        applyTheme(next.data);
      }}
      className="inline-flex gap-0.5 rounded-md border border-line bg-surface p-0.5"
    >
      {options.map(({ value, Icon }) => (
        <Toggle
          key={value}
          value={value}
          aria-label={messages.theme[value]}
          title={messages.theme[value]}
          className="flex size-8 items-center justify-center rounded-sm text-fg-subtle transition-colors duration-150 hover:text-fg data-pressed:bg-surface-3 data-pressed:text-fg"
        >
          <Icon aria-hidden className="size-4" strokeWidth={1.75} />
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
