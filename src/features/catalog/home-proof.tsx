import Link from "next/link";
import { format, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { getCatalogStats, getModule } from "@/lib/content/queries";
import { routes } from "./routes";

/** "1,340 drives · 305 modules · synced every 6 h": proof over decoration. */
export function ProofLine({ locale, facultyId, t }: { locale: Locale; facultyId: string; t: Dictionary }) {
  const stats = getCatalogStats(facultyId);
  const n = new Intl.NumberFormat(locale);
  return <p className="font-mono text-sm text-fg-muted">{format(t.home.proof, { drives: n.format(stats.resources), modules: n.format(stats.modules) })}</p>;
}

/** Modules that got new drives in the last week. Hidden when there are none. */
export function NewThisWeek({ locale, facultyId, t }: { locale: Locale; facultyId: string; t: Dictionary }) {
  const items = getCatalogStats(facultyId).newThisWeek.flatMap(({ moduleId, count }) => {
    const mod = getModule(facultyId, moduleId);
    return mod ? [{ mod, count }] : [];
  });
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="new-title" className="flex flex-col gap-3">
      <h2 id="new-title" className="section-title">{t.home.newThisWeek}</h2>
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {items.map(({ mod, count }) => (
          <li key={mod.id} className="shrink-0">
            <Link href={routes.module(locale, facultyId, mod.id)} className="row-surface flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 hover:bg-surface-2">
              <span className="font-mono text-sm text-fg">{mod.code}</span>
              <span className="text-xs text-accent-text">+{plural(locale, t.catalog.drives, count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
