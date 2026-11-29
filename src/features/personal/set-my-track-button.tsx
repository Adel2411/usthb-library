"use client";

import { Check, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import type { YearId } from "@/lib/content/schemas";
import { myTrack } from "./stores";

/** "Définir comme mon parcours" on a track-year page. One track at a time: setting it replaces the previous one; pressing it again removes it. */
export function SetMyTrackButton({ faculty, track, year }: { faculty: string; track: string; year: YearId }) {
  const { messages } = useI18n();
  const saved = useStoredValue(myTrack);
  const isMine = saved?.track === track && saved.year === year;
  return (
    <Button size="sm" variant={isMine ? "ghost" : "secondary"} aria-pressed={isMine} onClick={() => myTrack.write(isMine ? null : { faculty, track, year })}>
      {isMine ? <Check aria-hidden /> : <MapPin aria-hidden />}
      {isMine ? messages.myTrack.isMine : messages.myTrack.setAsMine}
    </Button>
  );
}
