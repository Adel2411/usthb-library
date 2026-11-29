import { InlineScript } from "@/components/inline-script";
import type { Metadata } from "next";
import { themeScript } from "@/features/theme/theme-script";
import { basePath } from "@/lib/base-path";
import { fontVariables } from "./fonts";
import { HeroArt } from "@/components/catalog/hero-art";
import { buttonClass } from "@/components/ui/button";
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
        <div className="flex min-h-dvh flex-col">
          <header className="border-b border-line">
            <div className="mx-auto flex h-14 w-full max-w-[80rem] items-center px-4 md:h-16 md:px-6">
              <a href={`${basePath}/en/`} aria-label="USTHB Library" className="inline-flex rounded-md">
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG under the base path */}
                <img src={`${basePath}/brand/logo-full-dark.svg`} alt="" width={154} height={29} className="h-7 w-auto light:hidden" />
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG under the base path */}
                <img src={`${basePath}/brand/logo-full-light.svg`} alt="" width={154} height={29} className="hidden h-7 w-auto light:block" />
              </a>
            </div>
          </header>
          <main className="flex flex-1 items-center justify-center px-4 py-10">
            <section className="flex w-full max-w-xl flex-col items-center gap-6 rounded-2xl border border-line bg-surface bg-[linear-gradient(160deg,rgb(255_255_255/0.07),rgb(255_255_255/0.01)_60%)] px-6 py-10 text-center shadow-inset md:px-10 md:py-14">
              <HeroArt className="h-16 w-auto opacity-80 md:h-20" />
              <p className="font-mono text-6xl font-medium tracking-tight text-accent-text md:text-7xl">404</p>
              <div lang="en" className="flex flex-col gap-2">
                <h1 className="text-2xl font-normal text-fg md:text-3xl">{en.notFound.title}</h1>
                <p className="text-sm text-fg-muted md:text-base">{en.notFound.body}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <a href={`${basePath}/en/`} className={buttonClass({ variant: "primary", size: "lg" })}>{en.notFound.home}</a>
                <a href={`${basePath}/en/browse/`} className={buttonClass({ variant: "secondary", size: "lg" })}>{en.notFound.browse}</a>
              </div>
              <div lang="fr" className="flex w-full flex-col items-center gap-1 border-t border-line pt-5 text-sm">
                <p className="text-fg-muted">{fr.notFound.title}. {fr.notFound.body}</p>
                <a href={`${basePath}/fr/`} className="text-accent-text underline underline-offset-4">{fr.notFound.home}</a>
              </div>
            </section>
          </main>
        </div>
      </body>
    </html>
  );
}
