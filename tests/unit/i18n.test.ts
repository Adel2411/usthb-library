import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en.json";
import fr from "@/i18n/dictionaries/fr.json";
import { format, pick, plural } from "@/i18n/format";
import { switchLocalePath } from "@/features/locale/locale-switcher";

function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

describe("dictionaries", () => {
  it("fr and en have exactly the same keys", () => {
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });
  it("has no empty strings", () => {
    for (const dict of [fr, en]) for (const key of keys(dict)) expect(key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], dict), key).not.toBe("");
  });
});

describe("format helpers", () => {
  it("interpolates placeholders and keeps unknown ones", () => {
    expect(format("Semestre {n} · {x}", { n: 3 })).toBe("Semestre 3 · {x}");
  });
  it("pluralizes per locale, with a zero form", () => {
    expect(plural("fr", fr.resource.count, 0)).toBe("Aucune ressource");
    expect(plural("fr", fr.resource.count, 1)).toBe("1 ressource");
    expect(plural("fr", fr.resource.count, 6)).toBe("6 ressources");
    expect(plural("en", en.resource.count, 1)).toBe("1 resource");
  });
  it("picks localized text with French fallback", () => {
    expect(pick({ fr: "Bases de données", en: "Databases" }, "en")).toBe("Databases");
    expect(pick({ fr: "Bases de données" }, "en")).toBe("Bases de données");
    expect(pick({ fr: "Bases de données", en: "Databases" }, "fr")).toBe("Bases de données");
  });
});

describe("switchLocalePath", () => {
  it("swaps only the locale segment", () => {
    expect(switchLocalePath("/fr/informatique/m/acad-thl/", "en")).toBe("/en/informatique/m/acad-thl/");
    expect(switchLocalePath("/en/", "fr")).toBe("/fr/");
  });
});
