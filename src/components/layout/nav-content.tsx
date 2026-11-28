import { BookOpen, GraduationCap, Heart, House, Info, PlusCircle, Wrench } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { LocaleSwitcher } from "@/features/locale/locale-switcher";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { InstallCard } from "@/features/pwa/install-card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { NavItem } from "./nav-item";

const iconProps = { "aria-hidden": true, strokeWidth: 1.75 } as const;

/** Shared navigation used by the desktop sidebar and the phone drawer. */
export function NavContent({ locale, t }: { locale: Locale; t: Dictionary }) {
  const base = `/${locale}`;
  return (
    <div className="flex h-full flex-col gap-6">
      <nav aria-label={t.nav.main} className="flex flex-col gap-6">
        <ul className="flex flex-col gap-0.5">
          <li><NavItem href={`${base}/`} exact icon={<House {...iconProps} />}>{t.nav.home}</NavItem></li>
          <li><NavItem href={`${base}/favorites/`} icon={<Heart {...iconProps} />}>{t.nav.favorites}</NavItem></li>
          <li><NavItem href={`${base}/contribute/`} icon={<PlusCircle {...iconProps} />}>{t.nav.contribute}</NavItem></li>
          <li><NavItem href={`${base}/about/`} icon={<Info {...iconProps} />}>{t.nav.about}</NavItem></li>
        </ul>
        <div className="flex flex-col gap-2">
          <p className="px-2.5 text-xs text-fg-subtle">{t.nav.browse}</p>
          <ul className="flex flex-col gap-0.5">
            <li><NavItem href={`${base}/informatique/#licence`} icon={<BookOpen {...iconProps} />}>{t.programs.licence}</NavItem></li>
            <li><NavItem href={`${base}/informatique/#ingenieur`} icon={<Wrench {...iconProps} />}>{t.programs.ingenieur}</NavItem></li>
            <li><NavItem href={`${base}/informatique/#master`} icon={<GraduationCap {...iconProps} />}>{t.programs.master}</NavItem></li>
          </ul>
        </div>
      </nav>
      <div className="mt-auto flex flex-col gap-4">
        <InstallCard />
        <section className="flex flex-col gap-2 rounded-lg border border-line bg-linear-to-br from-surface-2 to-surface p-3 shadow-inset">
          <h2 className="text-sm text-fg">{t.cta.title}</h2>
          <p className="text-xs text-fg-subtle">{t.cta.body}</p>
          <ButtonLink href={`${base}/contribute/`} variant="primary" size="sm">{t.cta.action}</ButtonLink>
        </section>
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <LocaleSwitcher />
        </div>
      </div>
    </div>
  );
}
