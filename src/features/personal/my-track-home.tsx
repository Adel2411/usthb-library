"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useState } from "react";
import { ModuleTile } from "@/components/catalog/module-tile";
import { Button } from "@/components/ui/button";
import { routes } from "@/features/catalog/routes";
import { useCatalog } from "@/features/catalog/use-catalog";
import { format, pick, plural } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import { FavoriteButton } from "./favorite-button";
import { isOddSemesterTime, myTrack } from "./stores";
import { TrackPicker } from "./track-picker";

/** Home block: picker when no track is saved, otherwise the student's modules for the current semester. */
export function MyTrackHome() {
  const { locale, messages } = useI18n();
  const t = messages.myTrack;
  const saved = useStoredValue(myTrack);
  const { catalog, failed } = useCatalog();
  const [editing, setEditing] = useState(false);
  const [semesterChoice, setSemesterChoice] = useState<string | null>(null);

  const card = "flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 shadow-inset";
  if (failed) return <section className={card}><p className="text-sm text-danger">{t.error}</p></section>;
  // Reserve the final height while the catalog loads (no layout shift): picker card, or the modules grid.
  if (!catalog) {
    return (
      <section aria-busy="true" className={`${card} ${saved ? "min-h-[34rem] md:min-h-[26rem]" : "min-h-[24.5rem] md:min-h-[13.625rem]"}`}>
        <p className="text-sm text-fg-subtle">{t.loading}</p>
      </section>
    );
  }

  const track = saved ? catalog.tracks.find((tr) => tr.id === saved.track) : undefined;
  const year = track?.y.find((y) => y.id === saved?.year);

  if (!saved || !track || !year || editing) {
    return (
      <section aria-labelledby="my-track-title" className={card}>
        <div className="flex flex-col gap-1">
          <h2 id="my-track-title" className="text-base text-fg">{t.title}</h2>
          <p className="text-sm text-fg-muted">{t.body}</p>
        </div>
        <TrackPicker catalog={catalog} initial={saved} onDone={() => setEditing(false)} />
      </section>
    );
  }

  const label = `${year.id.toUpperCase()} ${track.c}`;
  const defaultSemester = year.s.find((_, i) => (i % 2 === 0) === isOddSemesterTime())?.id ?? year.s[0]?.id;
  const semester = year.s.find((s) => s.id === (semesterChoice ?? defaultSemester)) ?? year.s[0];
  const counts = new Map<string, number>();
  for (const r of catalog.resources) if (r.t.startsWith("module:")) counts.set(r.t.slice(7), (counts.get(r.t.slice(7)) ?? 0) + 1);

  return (
    <section aria-labelledby="my-track-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-track-title" className="text-lg text-fg">{format(t.yours, { track: label })}</h2>
        <div className="flex items-center gap-2">
          {year.s.length > 1 && (
            <ToggleGroup
              aria-label={t.year}
              value={semester ? [semester.id] : []}
              onValueChange={(v) => v[0] && setSemesterChoice(v[0])}
              className="inline-flex gap-0.5 rounded-md border border-line bg-surface p-0.5"
            >
              {year.s.map((s) => (
                <Toggle key={s.id} value={s.id} className="h-8 rounded-sm px-2.5 font-mono text-xs text-fg-subtle data-pressed:bg-surface-3 data-pressed:text-fg">
                  {s.id.toUpperCase()}
                </Toggle>
              ))}
            </ToggleGroup>
          )}
          <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>{t.change}</Button>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 lg:grid-cols-4">
        {semester?.m.map((id) => {
          const mod = catalog.modules[id];
          if (!mod) return null;
          const count = counts.get(id) ?? 0;
          return (
            <li key={id}>
              <ModuleTile
                href={routes.module(locale, mod.f, id)}
                id={id}
                code={mod.c}
                name={pick(mod.n, locale)}
                meta={`${label} · ${semester.id.toUpperCase()}`}
                countLabel={plural(locale, messages.resource.count, count)}
                empty={count === 0}
                action={<FavoriteButton kind="modules" id={id} label={mod.c} />}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
