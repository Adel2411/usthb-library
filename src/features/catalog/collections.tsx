import { CollectionCard } from "@/components/catalog/collection-card";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Resource } from "@/lib/content/schemas";
import { ResourceActions } from "@/features/contribute/resource-actions";
import { FavoriteButton } from "@/features/personal/favorite-button";

/** Whole-year / whole-track drives section. Renders nothing when empty. */
export function Collections({ id, title, scope, resources, t }: { id: string; title: string; scope: string; resources: Resource[]; t: Dictionary }) {
  if (resources.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-lg text-fg">{title}</h2>
      <ul className="flex flex-col gap-2">
        {resources.map((r) => (
          <li key={r.id}>
            <CollectionCard resourceId={r.id} title={r.title} scope={scope} url={r.url} academicYear={r.academicYear} openLabel={t.resource.open} newTabLabel={t.resource.opensInNewTab} action={<><FavoriteButton kind="resources" id={r.id} label={r.title} /><ResourceActions resourceId={r.id} url={r.url} title={r.title} /></>} />
          </li>
        ))}
      </ul>
    </section>
  );
}
