"use client";

import { useCatalog } from "@/features/catalog/use-catalog";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import { myTrack } from "./stores";
import { TrackPicker } from "./track-picker";

/** First visit: pick your track right on the home page (UX audit). Saving switches home to "your modules". */
export function HomeTrackPicker() {
  const { messages } = useI18n();
  const saved = useStoredValue(myTrack);
  const { catalog } = useCatalog(saved === null);
  if (saved) return null;
  return (
    <section aria-labelledby="pick-track" className="row-surface flex min-h-48 flex-col gap-3 rounded-2xl p-4 md:p-5">
      <div className="flex flex-col gap-1">
        <h2 id="pick-track" className="section-title">{messages.myTrack.pickTitle}</h2>
        <p className="text-sm text-fg-muted">{messages.myTrack.body}</p>
      </div>
      {catalog ? <TrackPicker catalog={catalog} initial={null} onDone={() => {}} /> : <p aria-busy="true" className="text-sm text-fg-muted">{messages.myTrack.loading}</p>}
    </section>
  );
}
