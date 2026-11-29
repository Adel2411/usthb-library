// Where "Add a resource" leads: the site's own form, with the module or year already picked.
import { routes } from "@/features/catalog/routes";
import type { Locale } from "@/i18n/config";
import type { Module, ResolvedTrack } from "@/lib/content/model";
import type { YearId } from "@/lib/content/schemas";

export type ContributeAction = { href: string };

const action = (locale: Locale, query?: Record<string, string>): ContributeAction => ({ href: routes.contribute(locale, query)});

export const genericContribute = (locale: Locale) => action(locale);
export const moduleContribute = (locale: Locale, mod: Module) => action(locale, { module: mod.id });
export const trackYearContribute = (locale: Locale, track: ResolvedTrack, yearId: YearId) => action(locale, { track: track.id, year: yearId });
