import type { Metadata } from "next";
import { site } from "@/config/site";
import { fontVariables } from "../fonts";
import "../globals.css";
import { contentSecurityPolicy } from "@/config/csp";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  alternates: { languages: { fr: "/fr/", en: "/en/", "x-default": "/en/" } },
};

/** Minimal root layout for "/" (locale redirect only). Locale pages use app/[locale]/layout.tsx. */
export default function RootRedirectLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" className={`${fontVariables} antialiased`}>
      <head>
        {contentSecurityPolicy && <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
