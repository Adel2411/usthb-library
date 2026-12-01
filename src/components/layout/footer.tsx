import { site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import Link from "next/link";

export function Footer({ locale, t }: { locale: Locale; t: Dictionary }) {
  const link = "inline-flex min-h-11 items-center hover:text-fg";
  return (
    <footer className="mt-auto flex flex-col gap-3 border-t border-line pt-4 pb-8 text-sm text-fg-muted">
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        <li><a className={link} href={site.repository} target="_blank" rel="noopener noreferrer">{t.footer.github}</a></li>
        <li><Link className={link} href={`/${locale}/contribute/`}>{t.footer.contribute}</Link></li>
        <li><Link className={link} href={`/${locale}/about/`}>{t.nav.about}</Link></li>
        <li><a className={link} href="https://finfo.usthb.dz/" target="_blank" rel="noopener noreferrer">{t.footer.faculty}</a></li>
      </ul>
      <p>{t.footer.disclaimer}</p>
    </footer>
  );
}
