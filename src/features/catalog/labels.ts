// Display labels shared by catalog pages.
import type { ResolvedTrack } from "@/lib/content/model";
import type { SemesterId, YearId } from "@/lib/content/schemas";

export const yearLabel = (year: YearId) => year.toUpperCase();
export const semesterNumber = (semester: SemesterId) => semester.slice(1);

/** "L2 ACAD", "ING3 SOFT", "M1 SII". */
export const trackYearLabel = (track: Pick<ResolvedTrack, "code">, year: YearId) => `${yearLabel(year)} ${track.code}`;

/** "L2–L3 ACAD", "M1–M2 SII", "L1 INFO". */
export function trackLabel(track: ResolvedTrack): string {
  const own = track.years.filter((y) => !y.inheritedFrom).map((y) => yearLabel(y.id));
  const span = own.length > 1 ? `${own[0]}–${own[own.length - 1]}` : (own[0] ?? "");
  return span ? `${span} ${track.code}` : track.code;
}
