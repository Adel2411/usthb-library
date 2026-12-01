import { Compass, House, Plus, Settings, Star } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { RecentsTracker } from "@/features/personal/recents-tracker";
import { SidebarTrack } from "@/features/personal/sidebar-track";
import { PwaClient } from "@/features/pwa/pwa-client";
import { CommandPalette, SearchTrigger } from "@/features/search/command-palette";
import { PreferencesSheet } from "@/features/settings/preferences-sheet";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Footer } from "./footer";
import { Logo } from "./logo";
import { SideNavLink, TabLink } from "./nav-link";

const icon = { "aria-hidden": true, strokeWidth: 1.75 } as const;
const programs = ["licence", "ingenieur", "master"] as const;

/**
 * Halo shell. Desktop (≥ 1024 px): glass sidebar + content column that fills the screen.
 * Phones and tablets: glass top bar and a floating glass tab bar (Home, Browse, Saved, Share).
 * Everything is sized in rem, so the fluid root scales the whole layout on large screens.
 */
export function AppShell({ locale, t, children }: { locale: Locale; t: Dictionary; children: React.ReactNode }) {
  const base = `/${locale}`;
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <a href="#main" className="fixed start-2 top-2 z-50 -translate-y-20 rounded-xl bg-action px-3 py-2 text-sm text-on-action focus:translate-y-0">
        {t.nav.skipToContent}
      </a>

      <aside className="glass sticky top-0 hidden h-dvh flex-col gap-1 overflow-y-auto rounded-none px-4 py-6 shadow-[inset_-1px_0_0_var(--hairline)] lg:flex">
        <Logo href={`${base}/`} label="USTHB Library" className="mb-6 ms-2" />
        <nav aria-label={t.nav.main} className="flex flex-col gap-1">
          <SideNavLink href={`${base}/`} exact icon={<House {...icon} />}>{t.nav.home}</SideNavLink>
          <SideNavLink href={`${base}/browse/`} icon={<Compass {...icon} />}>{t.nav.browse}</SideNavLink>
          <SideNavLink href={`${base}/favorites/`} icon={<Star {...icon} />}>{t.nav.saved}</SideNavLink>
          <SideNavLink href={`${base}/settings/`} icon={<Settings {...icon} />}>{t.nav.settings}</SideNavLink>
        </nav>
        <hr className="my-4 border-line" />
        <p className="px-3 pb-1 font-mono text-xs tracking-widest text-fg-muted uppercase">{t.nav.yourTrack}</p>
        <SidebarTrack />
        <p className="mt-4 px-3 pb-1 font-mono text-xs tracking-widest text-fg-muted uppercase">{t.nav.programs}</p>
        <ul className="flex flex-col">
          {programs.map((p) => (
            <li key={p}>
              <Link href={`${base}/browse/#${p}`} className="flex min-h-11 items-center rounded-xl px-3 text-base text-fg-muted hover:text-fg">{t.programs[p]}</Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-[linear-gradient(160deg,rgb(0_161_227/0.16),rgb(0_161_227/0.03)),var(--surface)] p-4 shadow-[inset_0_0_0_1px_var(--hairline)] light:bg-[linear-gradient(160deg,rgb(0_161_227/0.12),#fff)]">
          <p className="font-head text-base leading-snug font-medium text-fg">{t.nav.shareTitle}</p>
          <ButtonLink href={`${base}/contribute/`} variant="primary" size="sm" className="self-start">{t.nav.shareCta}</ButtonLink>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="glass sticky top-0 z-30 rounded-none shadow-[inset_0_-1px_0_var(--hairline)] lg:bg-transparent lg:shadow-none lg:backdrop-blur-none">
          <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-2 px-4 md:h-16 md:px-6 lg:px-10">
            <Logo href={`${base}/`} label="USTHB Library" className="lg:hidden" />
            <div className="ms-auto flex items-center gap-1 md:gap-2">
              <SearchTrigger />
              <PreferencesSheet />
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-10 px-4 pt-4 pb-28 md:px-6 lg:px-10 lg:pt-2 lg:pb-0">
          <main id="main" tabIndex={-1} className="flex flex-col gap-10 outline-none md:gap-12">
            {children}
          </main>
          <Footer locale={locale} t={t} />
        </div>
      </div>

      <nav aria-label={t.nav.main} className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-3xl p-1 lg:hidden">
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
