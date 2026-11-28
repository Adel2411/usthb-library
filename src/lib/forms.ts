// Prefilled Google Form URLs. Returns null while a form is not configured (see src/config/forms.ts).
import { forms, formOptions } from "@/config/forms";

export type SubmitPrefill = {
  moduleId?: string;
  moduleName?: string;
  /** Form track option label, e.g. "L2–L3 ACAD" (see trackLabel). */
  track?: string;
  /** "L2", "ING3"… */
  year?: string;
  /** "S4"… or the whole-year option. */
  semester?: string;
  scope?: keyof typeof formOptions.scope;
};

function build(base: string | null, entries: [string, string | undefined][]): string | null {
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set("usp", "pp_url");
  for (const [field, value] of entries) if (value) url.searchParams.set(field, value);
  return url.toString();
}

export function submitFormUrl(prefill: SubmitPrefill = {}): string | null {
  const f = forms.submit.fields;
  return build(forms.submit.url, [
    [f.moduleId, prefill.moduleId],
    [f.moduleName, prefill.moduleName],
    [f.track, prefill.track],
    [f.year, prefill.year],
    [f.semester, prefill.semester],
    [f.scope, prefill.scope ? formOptions.scope[prefill.scope] : undefined],
  ]);
}

export function reportFormUrl(resourceId: string, resourceUrl: string): string | null {
  const f = forms.report.fields;
  return build(forms.report.url, [
    [f.resourceId, resourceId],
    [f.resourceUrl, resourceUrl],
  ]);
}
