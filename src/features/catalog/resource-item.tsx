import { ResourceRow } from "@/components/catalog/resource-row";
import { TypeChip } from "@/components/ui/type-chip";
import { ResourceActions } from "@/features/contribute/resource-actions";
import { FavoriteButton } from "@/features/personal/favorite-button";
import { format, plural } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { ClientMessages } from "@/i18n/i18n-provider";
import type { Catalog } from "@/lib/content/catalog";
import type { Resource } from "@/lib/content/schemas";
import { groupDuplicates, isBundle, typesDistinguish, type ListedResource, type ResourceGroup } from "./resource-groups";

type Messages = Pick<ClientMessages, "resource" | "notice">;

export const fromResource = (r: Resource): ListedResource => ({
  id: r.id,
  title: r.title,
  url: r.url,
  types: r.types,
  driveType: r.driveType,
  academicYear: r.academicYear,
  contributor: r.contributor,
  addedAt: r.addedAt,
  reported: r.status === "reported",
});

export const fromCatalog = (r: Catalog["resources"][number]): ListedResource => ({
  id: r.id,
  title: r.ti,
  url: r.u,
  types: r.ty,
  driveType: r.dt,
  academicYear: r.ay,
  contributor: r.co,
  reported: r.st === "reported",
});

/** "Full module drive · Folder · ACAD B · 3 sources": only what tells rows apart, as quiet text. */
function metaLine(group: ResourceGroup, locale: Locale, t: Messages): string {
  const parts = [t.resource.kinds[group.driveType]];
  if (isBundle(group.types)) parts.unshift(t.resource.fullDrive);
  if (group.contributor) parts.push(group.contributor);
  if (group.sources.length > 1) parts.push(plural(locale, t.resource.sources, group.sources.length));
  return parts.join(" · ");
}

function Tag({ group, showTypes, t }: { group: ResourceGroup; showTypes: boolean; t: Messages }) {
  if (isBundle(group.types)) return null;
  if (group.types.includes("examens") && group.types.includes("corriges")) return <span className="tag">{t.resource.examsSolutions}</span>;
  if (!showTypes) return null;
  return group.types.map((type) => <TypeChip key={type} type={type} label={t.resource.types[type]} />);
}

export function ResourceGroupRow({ group, showTypes, locale, t }: { group: ResourceGroup; showTypes: boolean; locale: Locale; t: Messages }) {
  const extra = group.sources.slice(1).map((s, i) => ({ url: s.url, label: format(t.resource.openSource, { n: i + 2 }) }));
  return (
    <ResourceRow
      resourceId={group.id}
      title={group.title}
      url={group.url}
      tag={<Tag group={group} showTypes={showTypes} t={t} />}
      meta={metaLine(group, locale, t)}
      academicYear={group.academicYear}
      yearUnknownLabel={t.resource.yearUnknown}
      reportedLabel={group.reported ? t.notice.reported : undefined}
      openLabel={t.resource.open}
      newTabLabel={t.resource.opensInNewTab}
      actions={
        <>
          <FavoriteButton kind="resources" id={group.id} label={group.title} />
          <ResourceActions resourceId={group.id} url={group.url} title={group.title} sources={extra} />
        </>
      }
    />
  );
}

/** A plain list of drives: merges duplicates, shows type chips only when they differ. */
export function ResourceRows({ resources, locale, t }: { resources: ListedResource[]; locale: Locale; t: Messages }) {
  const groups = groupDuplicates(resources);
  const showTypes = typesDistinguish(groups);
  return (
    <ul className="flex flex-col gap-2">
      {groups.map((g) => (
        <li key={g.id}>
          <ResourceGroupRow group={g} showTypes={showTypes} locale={locale} t={t} />
        </li>
      ))}
    </ul>
  );
}
