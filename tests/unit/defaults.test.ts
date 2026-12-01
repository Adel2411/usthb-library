import { describe, expect, it } from "vitest";
import { defaultLocale } from "@/i18n/config";
import { themePreference } from "@/features/theme/theme";
import { localePreference } from "@/features/locale/locale";

describe("defaults", () => {
  it("opens in English and dark mode", () => {
    expect(defaultLocale).toBe("en");
    expect(localePreference.fallback).toBe("en");
    expect(themePreference.fallback).toBe("dark");
  });
});
