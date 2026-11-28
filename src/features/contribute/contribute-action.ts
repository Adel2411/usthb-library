// Where "Ajouter une ressource" leads: the prefilled Google Form when configured, else the Contribute page.
import { trackLabel, yearLabel } from "@/features/catalog/labels";
import { routes } from "@/features/catalog/routes";
import type { Locale } from "@/i18n/config";
import type { Module, ResolvedTrack } from "@/lib/content/model";
import type { SemesterId, YearId } from "@/lib/content/schemas";
import { submitFormUrl, type SubmitPrefill } from "@/lib/forms";

export type ContributeAction = { href: string; external: boolean };

function action(locale: Locale, prefill?: SubmitPrefill): ContributeAction {
  const url = submitFormUrl(prefill);
  return url ? { href: url, external: true } : { href: routes.contribute(locale), external: false };
}

export const genericContribute = (locale: Locale) => action(locale);

export function moduleContribute(locale: Locale, mod: Module, slot?: { track: ResolvedTrack; yearId: YearId; semesterId: SemesterId }) {
  return action(locale, {
    moduleId: mod.id,
    moduleName: `${mod.code} · ${mod.name.fr}`,
    scope: "module",
    ...(slot ? { track: trackLabel(slot.track), year: yearLabel(slot.yearId), semester: slot.semesterId.toUpperCase() } : {}),
  });
}

export function trackYearContribute(locale: Locale, track: ResolvedTrack, yearId: YearId) {
  return action(locale, { track: trackLabel(track), year: yearLabel(yearId), scope: "collection" });
}
