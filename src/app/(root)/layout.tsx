import type { Metadata } from "next";
import { site } from "@/config/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  alternates: { languages: { fr: "/fr/", en: "/en/", "x-default": "/fr/" } },
};

/** Minimal root layout for "/" (locale redirect only). Locale pages use app/[locale]/layout.tsx. */
export default function RootRedirectLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-theme="dark" className={`${fontVariables} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
