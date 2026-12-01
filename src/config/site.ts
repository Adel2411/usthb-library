/** Public site configuration. Nothing here is secret. */
export const site = {
  name: "USTHB Library",
  description: "Courses, tutorials and past exams for USTHB Computer Science. Free, no account, works offline.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  repository: "https://github.com/MicroClub-USTHB/usthb-library",
  themeColor: "#05080F",
  author: { name: "Adel HB", url: "https://adel2411.github.io/" },
} as const;

/** Open Graph locale codes, shared shape with Edtly (lib/site.ts there). */
export const ogLocales = { en: "en_US", fr: "fr_FR" } as const;
