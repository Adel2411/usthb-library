import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { RecentsTracker } from "@/features/personal/recents-tracker";
import { PwaClient } from "@/features/pwa/pwa-client";
import { CommandPalette, SearchTrigger } from "@/features/search/command-palette";
import { Footer } from "./footer";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavContent } from "./nav-content";

/** Sidebar on tablet/desktop (≥ 810px), top bar + drawer on phones. docs/08-design-system.md §5. */
export function AppShell({ locale, t, children }: { locale: Locale; t: Dictionary; children: React.ReactNode }) {
  const home = `/${locale}/`;
  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="fixed start-2 top-2 z-50 -translate-y-20 rounded-md bg-brand-500 px-3 py-2 text-sm text-on-brand focus:translate-y-0">
        {t.nav.skipToContent}
      </a>

      <aside className="sticky top-0 hidden h-dvh w-[200px] shrink-0 flex-col gap-8 border-e border-line bg-bg-subtle px-3 py-6 md:flex lg:w-[232px] lg:px-4">
        <div className="flex flex-col gap-5">
          <div className="px-1.5">
            <Logo href={home} label="USTHB Library" />
          </div>
          <SearchTrigger variant="sidebar" />
        </div>
        <NavContent locale={locale} t={t} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-overlay px-4 backdrop-blur-md md:hidden">
          <Logo href={home} label="USTHB Library" />
          <div className="flex items-center">
            <SearchTrigger variant="icon" />
            <MobileNav>
              <NavContent locale={locale} t={t} />
            </MobileNav>
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-10 px-4 pt-6 md:px-6 md:pt-8 lg:px-8">
          <main id="main" tabIndex={-1} className="flex flex-col gap-10 outline-none">
            {children}
          </main>
          <Footer locale={locale} t={t} />
        </div>
      </div>
      <CommandPalette />
      <RecentsTracker />
      <PwaClient />
    </div>
  );
}
