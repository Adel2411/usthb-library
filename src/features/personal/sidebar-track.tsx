"use client";

import Link from "next/link";
import { routes } from "@/features/catalog/routes";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import { myTrack } from "./stores";

/** Sidebar "Your track" shortcut: the saved track-year, or a link to pick one. */
export function SidebarTrack() {
  const { locale, messages } = useI18n();
  const saved = useStoredValue(myTrack);
  const cls = "flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 font-mono text-sm hover:bg-[var(--glass)]";
  if (!saved) return <Link href={`/${locale}/settings/`} className={`${cls} text-accent-text`}>{messages.nav.pickTrack}</Link>;
  const code = saved.track.split("-").slice(1).join(" ").toUpperCase();
  const year = saved.year.toUpperCase();
  return (
    <Link href={routes.trackYear(locale, saved.faculty, saved.track, saved.year)} className={`${cls} text-fg`}>
      {code === year ? year : `${year} ${code}`}
      <span className="text-accent-text" aria-hidden>→</span>
    </Link>
  );
}
