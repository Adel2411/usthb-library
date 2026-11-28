import { InlineScript } from "@/components/inline-script";
import type { Metadata } from "next";
import { themeScript } from "@/features/theme/theme-script";
import { basePath } from "@/lib/base-path";
import { fontVariables } from "./fonts";
import fr from "@/i18n/dictionaries/fr.json";
import en from "@/i18n/dictionaries/en.json";
import "./globals.css";
import { contentSecurityPolicy } from "@/config/csp";

// Legacy prefix from the github.io address. Old bookmarks, shared links and cached pages may still point
// to /usthb-library/...; on the custom domain, forward them to the same page without the prefix.
const LEGACY_BASE_PATH = "/usthb-library";
const legacyRedirect = `(function(){var b=${JSON.stringify(LEGACY_BASE_PATH)},p=location.pathname;if(${JSON.stringify(basePath)}!==b&&(p===b||p.indexOf(b+"/")===0))location.replace((p.slice(b.length)||"/")+location.search+location.hash)})()`;

export const metadata: Metadata = { title: "404 · USTHB Library", robots: { index: false } };

/** Served for any unmatched URL (out/404.html on GitHub Pages). Bilingual: no locale is known here. */
export default function GlobalNotFound() {
  return (
    <html lang="en" data-theme="dark" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        {contentSecurityPolicy && <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />}
        <InlineScript html={legacyRedirect} />
        <InlineScript html={themeScript} />
      </head>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-4">
          <p className="font-mono text-3xl text-accent-text">404</p>
          {[{ t: en, l: "en" }, { t: fr, l: "fr" }].map(({ t, l }) => (
            <section key={l} lang={l} className="flex flex-col gap-2">
              <h1 className="text-xl text-fg">{t.notFound.title}</h1>
              <p className="text-sm text-fg-muted">{t.notFound.body}</p>
              <a href={`${basePath}/${l}/`} className="text-sm text-accent-text underline underline-offset-4">{t.notFound.home}</a>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
