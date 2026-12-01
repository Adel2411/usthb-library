"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/i18n-provider";
import { ResourceGroupRow } from "./resource-item";
import { groupDuplicates, matchesFilter, resourceFilters, typesDistinguish, yearUnknownLast, type ListedResource, type ResourceFilter } from "./resource-groups";

/**
 * Module drives with two filters: All / Exams only / Solutions, and academic year.
 * True duplicates merge into one row with several sources. The full list is server-rendered.
 */
export function ResourceList({ resources }: { resources: ListedResource[] }) {
  const { locale, messages } = useI18n();
  const t = messages.catalog;
  const [filter, setFilter] = useState<ResourceFilter>("all");
  const [year, setYear] = useState("");

  const groups = yearUnknownLast(groupDuplicates(resources));
  const showTypes = typesDistinguish(groups);
  const counts = Object.fromEntries(resourceFilters.map((f) => [f, groups.filter((g) => matchesFilter(g.types, f)).length])) as Record<ResourceFilter, number>;
  const years = [...new Set(groups.flatMap((g) => (g.academicYear ? [g.academicYear] : [])))].sort().reverse();
  const visible = groups.filter((g) => matchesFilter(g.types, filter) && (!year || g.academicYear === year));
  const labels: Record<ResourceFilter, string> = { all: t.filterAll, exams: t.filterExams, solutions: t.filterSolutions };

  return (
    <section aria-label={t.filters} className="flex flex-col gap-3">
      <h2 className="sr-only">{t.resources}</h2>
      {groups.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup value={[filter]} onValueChange={(v) => setFilter((v[0] as ResourceFilter | undefined) ?? "all")} aria-label={t.filters} className="flex flex-wrap gap-1.5">
            {resourceFilters
              .filter((f) => f === "all" || counts[f] > 0)
              .map((f) => (
                <Toggle key={f} value={f} className="chip">
                  {labels[f]}
                  <span className="font-mono text-xs opacity-80">{counts[f]}</span>
                </Toggle>
              ))}
          </ToggleGroup>
          {years.length > 1 && (
            <label className="ms-auto flex items-center gap-2">
              <span className="sr-only">{t.academicYear}</span>
              <Select size="sm" value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="">{t.allYears}</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </Select>
            </label>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-2 py-4">
          <p className="text-sm text-fg-muted">{t.noMatch}</p>
          <Button size="sm" onClick={() => { setFilter("all"); setYear(""); }}>{t.clearFilters}</Button>
        </div>
      ) : (
        <ul aria-live={filter !== "all" || year ? "polite" : undefined} className="flex flex-col gap-2">
          {visible.map((g) => (
            <li key={g.id}>
              <ResourceGroupRow group={g} showTypes={showTypes} locale={locale} t={messages} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
