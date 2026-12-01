import { Compass, House, Plus, Settings, Star } from "lucide-react";
import Link from "next/link";
import { RecentsTracker } from "@/features/personal/recents-tracker";
import { PwaClient } from "@/features/pwa/pwa-client";
import { CommandPalette, SearchTrigger } from "@/features/search/command-palette";
import { PreferencesSheet } from "@/features/settings/preferences-sheet";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Footer } from "./footer";
import { Logo } from "./logo";
import { TabLink, TopNavLink } from "./nav-link";

const icon = { "aria-hidden": true, strokeWidth: 1.75 } as const;

/**
 * Top bar on every screen; bottom tab bar on phones (< 768 px). No sidebar: 4 destinations only.
 * Content width scales with the root font size.
 */
export function AppShell({ locale, t, children }: { locale: Locale; t: Dictionary; children: React.ReactNode }) {
  const base = `/${locale}`;
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="fixed start-2 top-2 z-50 -translate-y-20 rounded-md bg-brand-500 px-3 py-2 text-sm text-on-brand focus:translate-y-0">
        {t.nav.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-overlay backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-[80rem] items-center gap-2 px-4 md:h-16 md:gap-4 md:px-6">
          <Logo href={`${base}/`} label="USTHB Library" />
          <nav aria-label={t.nav.main} className="hidden items-center gap-1 md:flex">
            <TopNavLink href={`${base}/browse/`}>{t.nav.browse}</TopNavLink>
            <TopNavLink href={`${base}/favorites/`}>{t.nav.saved}</TopNavLink>
            <TopNavLink href={`${base}/contribute/`}>{t.nav.contribute}</TopNavLink>
          </nav>
          <div className="ms-auto flex items-center gap-1 md:gap-2">
            <SearchTrigger />
            <PreferencesSheet />
            <Link href={`${base}/settings/`} aria-label={t.nav.settings} className="flex size-11 items-center justify-center rounded-md text-fg-muted hover:bg-surface-2 hover:text-fg md:flex">
              <Settings {...icon} className="size-5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[80rem] flex-1 flex-col gap-10 px-4 pt-6 pb-24 md:px-6 md:pt-10 md:pb-0">
        <main id="main" tabIndex={-1} className="flex flex-col gap-10 outline-none md:gap-12">
          {children}
        </main>
        <Footer locale={locale} t={t} />
      </div>

      <nav aria-label={t.nav.main} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-overlay pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="flex">
          <TabLink href={`${base}/`} exact icon={<House {...icon} />}>{t.nav.home}</TabLink>
          <TabLink href={`${base}/browse/`} icon={<Compass {...icon} />}>{t.nav.browse}</TabLink>
          <TabLink href={`${base}/favorites/`} icon={<Star {...icon} />}>{t.nav.saved}</TabLink>
          <TabLink href={`${base}/contribute/`} icon={<Plus {...icon} />}>{t.nav.share}</TabLink>
        </div>
      </nav>

      <CommandPalette />
      <RecentsTracker />
      <PwaClient />
    </div>
  );
}
