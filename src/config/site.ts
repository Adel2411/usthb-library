/** Public site configuration. Nothing here is secret. */
export const site = {
  name: "USTHB Library",
  description:
    "Cours, TD, TP et examens partagés par les étudiants de l'USTHB, accessibles hors ligne.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  repository: "https://github.com/MicroClub-USTHB/usthb-library",
  themeColor: "#05080F",
} as const;
