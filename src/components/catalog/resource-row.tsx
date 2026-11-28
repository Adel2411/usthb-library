import { ArrowUpRight } from "lucide-react";
import { ExternalButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TypeChip } from "@/components/ui/type-chip";
import { YearBadge } from "@/components/ui/year-badge";
import type { ResourceType } from "@/lib/content/schemas";

export type ResourceRowProps = {
  /** Used to record "recently opened" (see features/recents). */
  resourceId: string;
  title: string;
  url: string;
  types: { id: ResourceType; label: string }[];
  academicYear?: string;
  contributor?: string;
  reportedLabel?: string;
  openLabel: string;
  newTabLabel: string;
  /** Slot for client actions (favorite, menu) added in later phases. */
  actions?: React.ReactNode;
};

export function ResourceRow({ resourceId, title, url, types, academicYear, contributor, reportedLabel, openLabel, newTabLabel, actions }: ResourceRowProps) {
  return (
    <article className="flex flex-col gap-2 border-b border-line py-3 last:border-b-0 md:flex-row md:items-center md:gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <ul className="flex flex-wrap gap-1.5">
          {types.map((t) => (
            <li key={t.id}>
              <TypeChip type={t.id} label={t.label} />
            </li>
          ))}
        </ul>
        <h3 className="text-base text-fg">{title}</h3>
        <p className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
          {academicYear && <YearBadge year={academicYear} />}
          {contributor && <span>{contributor}</span>}
          {reportedLabel && <Notice kind="reported">{reportedLabel}</Notice>}
        </p>
      </div>
      <div className="flex items-center gap-1 self-end md:self-auto">
        {actions}
        <ExternalButton href={url} data-resource-id={resourceId} size="md" aria-label={`${openLabel} — ${title} (${newTabLabel})`}>
          {openLabel}
          <ArrowUpRight aria-hidden />
        </ExternalButton>
      </div>
    </article>
  );
}
