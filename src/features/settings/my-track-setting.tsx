"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/features/catalog/use-catalog";
import { myTrack } from "@/features/personal/stores";
import { TrackPicker } from "@/features/personal/track-picker";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";

/** "My track" in Settings: home then opens on the student's modules. */
export function MyTrackSetting() {
  const { messages } = useI18n();
  const t = messages.myTrack;
  const saved = useStoredValue(myTrack);
  const { catalog, failed } = useCatalog();
  const [done, setDone] = useState(false);

  return (
    <section aria-labelledby="my-track-setting" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="my-track-setting" className="text-lg text-fg">{t.settingTitle}</h2>
        <p className="text-sm text-fg-muted">{t.body}</p>
      </div>
      {failed ? (
        <p className="text-sm text-danger">{t.error}</p>
      ) : !catalog ? (
        <p aria-busy="true" className="min-h-28 text-sm text-fg-subtle">{t.loading}</p>
      ) : (
        <TrackPicker key={saved?.track ?? "none"} catalog={catalog} initial={saved} onDone={() => setDone(true)} />
      )}
      {saved && (
        <div>
          <Button size="sm" variant="ghost" onClick={() => myTrack.write(null)}>{t.remove}</Button>
        </div>
      )}
      <p role="status" className="text-sm text-success">{done ? t.saved : ""}</p>
    </section>
  );
}
