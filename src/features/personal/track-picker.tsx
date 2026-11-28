"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { pick } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import type { Catalog } from "@/lib/content/catalog";
import type { YearId } from "@/lib/content/schemas";
import { myTrack, type MyTrack } from "./stores";

const programs = ["licence", "ingenieur", "master"] as const;
const select = "h-11 w-full rounded-md border border-line-strong bg-surface-2 px-3 text-md text-fg";

/** Program → specialty → year, saved on the device. */
export function TrackPicker({ catalog, initial, onDone }: { catalog: Catalog; initial: MyTrack | null; onDone: () => void }) {
  const { locale, messages } = useI18n();
  const t = messages.myTrack;
  const initialTrack = initial ? catalog.tracks.find((tr) => tr.id === initial.track) : undefined;
  const [program, setProgram] = useState<string>(initialTrack?.p ?? "licence");
  const [trackId, setTrackId] = useState(initial?.track ?? "");
  const [year, setYear] = useState<string>(initial?.year ?? "");

  const tracks = catalog.tracks.filter((tr) => tr.p === program && !tr.st);
  const track = tracks.find((tr) => tr.id === trackId);
  const years = track?.y ?? [];

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!track || !years.some((y) => y.id === year)) return;
        myTrack.write({ faculty: track.f, track: track.id, year: year as YearId });
        onDone();
      }}
    >
      <div className="grid gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-xs text-fg-muted">
          {t.program}
          <select className={select} value={program} onChange={(e) => (setProgram(e.target.value), setTrackId(""), setYear(""))}>
            {programs.map((p) => (
              <option key={p} value={p}>{messages.programs[p]}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-fg-muted">
          {t.track}
          <select className={select} value={trackId} required onChange={(e) => (setTrackId(e.target.value), setYear(""))}>
            <option value="" disabled>{t.choose}</option>
            {tracks.map((tr) => (
              <option key={tr.id} value={tr.id}>{`${tr.c} — ${pick(tr.n, locale)}`}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-fg-muted">
          {t.year}
          <select className={select} value={year} required disabled={!track} onChange={(e) => setYear(e.target.value)}>
            <option value="" disabled>{t.choose}</option>
            {years.map((y) => (
              <option key={y.id} value={y.id}>{y.id.toUpperCase()}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="primary">{t.save}</Button>
        {initial && <Button variant="ghost" onClick={onDone}>{t.cancel}</Button>}
      </div>
    </form>
  );
}
