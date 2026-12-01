"use client";

import { format } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";
import { useStoredValue } from "@/lib/storage";
import { isOddSemesterTime, myTrack } from "./stores";

const semesterOf: Record<string, [number, number]> = { l1: [1, 2], l2: [3, 4], l3: [5, 6], m1: [1, 2], m2: [3, 4], ing1: [1, 2], ing2: [3, 4], ing3: [5, 6], ing4: [7, 8], ing5: [9, 10] };

/** Hero eyebrow: "L2 ACAD · Semester 3" once a track is saved, the faculty otherwise. */
export function HomeEyebrow({ fallback }: { fallback: string }) {
  const { messages } = useI18n();
  const saved = useStoredValue(myTrack);
  if (!saved) return fallback;
  const code = saved.track.split("-").slice(1).join(" ").toUpperCase();
  const pair = semesterOf[saved.year];
  const n = pair ? pair[isOddSemesterTime() ? 0 : 1] : undefined;
  const year = saved.year.toUpperCase();
  const label = code === year ? year : `${year} ${code}`;
  return n ? `${label} · ${format(messages.semester.label, { n })}` : label;
}
