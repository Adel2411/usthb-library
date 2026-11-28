"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useState } from "react";
import { ResourceRow } from "@/components/catalog/resource-row";
import { Button } from "@/components/ui/button";
import { ResourceActions } from "@/features/contribute/resource-actions";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { useI18n } from "@/i18n/i18n-provider";
import { resourceTypes, type ResourceType } from "@/lib/content/schemas";

export type ListedResource = {
  id: string;
  title: string;
  url: string;
  types: ResourceType[];
  academicYear?: string;
  contributor?: string;
  reported: boolean;
};

/**
 * Module resources with client-side filters (content type, academic year).
 * The full list is server-rendered; filtering only hides rows, so it works without JS too.
 */
export function ResourceList({ resources, reportedLabel }: { resources: ListedResource[]; reportedLabel: string }) {
  const { messages } = useI18n();
  const [types, setTypes] = useState<string[]>([]);
  const [year, setYear] = useState("");

  const presentTypes = resourceTypes.filter((type) => resources.some((r) => r.types.includes(type)));
  const years = [...new Set(resources.flatMap((r) => (r.academicYear ? [r.academicYear] : [])))].sort().reverse();
  const visible = resources.filter((r) => (types.length === 0 || r.types.some((x) => types.includes(x))) && (!year || r.academicYear === year));
  const filtered = types.length > 0 || year !== "";

  return (
    <section aria-label={messages.catalog.filters} className="flex flex-col gap-3">
      <h2 className="sr-only">{messages.catalog.resources}</h2>
      {resources.length > 1 && (
        <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-2 border-b border-line bg-overlay px-4 py-2 backdrop-blur-md md:top-0 md:mx-0 md:rounded-lg md:border md:px-3">
          <ToggleGroup multiple value={types} onValueChange={setTypes} aria-label={messages.catalog.filters} className="flex flex-wrap gap-1.5">
            {presentTypes.map((type) => (
              <Toggle
                key={type}
                value={type}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-xs text-fg-muted transition-colors duration-150 hover:text-fg data-pressed:border-brand-500 data-pressed:bg-surface-3 data-pressed:text-fg"
              >
                {messages.resource.types[type]}
                <span className="font-mono text-fg-subtle">{resources.filter((r) => r.types.includes(type)).length}</span>
              </Toggle>
            ))}
          </ToggleGroup>
          {years.length > 1 && (
            <label className="ms-auto flex items-center gap-2 text-xs text-fg-subtle">
              <span className="sr-only">{messages.catalog.academicYear}</span>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="h-8 rounded-md border border-line bg-surface px-2 text-sm text-fg"
              >
                <option value="">{messages.catalog.allYears}</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-2 py-4">
          <p className="text-sm text-fg-muted">{messages.catalog.noMatch}</p>
          <Button size="sm" onClick={() => { setTypes([]); setYear(""); }}>{messages.catalog.clearFilters}</Button>
        </div>
      ) : (
        <ul aria-live={filtered ? "polite" : undefined}>
          {visible.map((r) => (
            <li key={r.id}>
              <ResourceRow
                resourceId={r.id}
                title={r.title}
                url={r.url}
                types={r.types.map((id) => ({ id, label: messages.resource.types[id] }))}
                academicYear={r.academicYear}
                contributor={r.contributor}
                reportedLabel={r.reported ? reportedLabel : undefined}
                openLabel={messages.resource.open}
                newTabLabel={messages.resource.opensInNewTab}
                actions={<><FavoriteButton kind="resources" id={r.id} label={r.title} /><ResourceActions resourceId={r.id} url={r.url} title={r.title} /></>}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
