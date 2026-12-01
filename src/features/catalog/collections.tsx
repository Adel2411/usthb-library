import { CollectionCard } from "@/components/catalog/collection-card";
import { format, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Resource } from "@/lib/content/schemas";
import { ResourceActions } from "@/features/contribute/resource-actions";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { fromResource } from "./resource-item";
import { groupDuplicates, type ResourceGroup } from "./resource-groups";

const SHOWN = 3;

/**
 * Whole-year / whole-track drives. Three rows, then "All N drives" (native <details>: works without JS).
 * Duplicates merge into one row with "N sources". Renders nothing when empty.
 */
export function Collections({ id, title, scope, resources, locale, t }: { id: string; title: string; scope: string; resources: Resource[]; locale: Locale; t: Dictionary }) {
  if (resources.length === 0) return null;
  const groups = groupDuplicates(resources.map(fromResource));
  const card = (g: ResourceGroup) => {
    const meta = [scope, ...(g.contributor ? [g.contributor] : []), ...(g.sources.length > 1 ? [plural(locale, t.resource.sources, g.sources.length)] : [])].join(" · ");
    const extra = g.sources.slice(1).map((s, i) => ({ url: s.url, label: format(t.resource.openSource, { n: i + 2 }) }));
    return (
      <li key={g.id}>
        <CollectionCard
          resourceId={g.id}
          title={g.title}
          meta={meta}
          url={g.url}
          academicYear={g.academicYear}
          yearUnknownLabel={t.resource.yearUnknown}
          openLabel={t.resource.open}
          newTabLabel={t.resource.opensInNewTab}
          action={<><FavoriteButton kind="resources" id={g.id} label={g.title} /><ResourceActions resourceId={g.id} url={g.url} title={g.title} sources={extra} /></>}
        />
      </li>
    );
  };
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="section-title flex items-baseline justify-between gap-3">
        {title}
        <span className="font-mono text-sm font-normal text-fg-muted">{plural(locale, t.catalog.drives, groups.length)}</span>
      </h2>
      <ul className="flex flex-col gap-2">{groups.slice(0, SHOWN).map(card)}</ul>
      {groups.length > SHOWN && (
        <details className="group flex flex-col gap-2">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center rounded-xl px-3 text-sm font-medium text-accent-text hover:bg-surface-2 group-open:hidden [&::-webkit-details-marker]:hidden">
            {format(t.catalog.seeAllDrives, { count: groups.length })}
          </summary>
          <ul className="flex flex-col gap-2">{groups.slice(SHOWN).map(card)}</ul>
        </details>
      )}
    </section>
  );
}
