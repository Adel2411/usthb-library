import { ArrowUpRight, FolderOpen } from "lucide-react";
import { ExternalButton } from "@/components/ui/button";
import { YearBadge } from "@/components/ui/year-badge";

/** Whole-year or whole-track drive: compact row with a folder badge. Solid surface. */
export function CollectionCard({ resourceId, title, meta, url, academicYear, yearUnknownLabel, openLabel, newTabLabel, action }: {
  resourceId: string;
  title: string;
  meta: string;
  url: string;
  academicYear?: string;
  yearUnknownLabel: string;
  openLabel: string;
  newTabLabel: string;
  action?: React.ReactNode;
}) {
  return (
    <article className="row-surface grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl p-3">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-accent-text">
        <FolderOpen className="size-5" strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h3 className="text-sm font-medium text-fg">{title}</h3>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-fg-muted">
          <span>{meta}</span>
          {academicYear ? <YearBadge year={academicYear} /> : <YearBadge unknown={yearUnknownLabel} />}
        </p>
      </div>
      <div className="flex items-center">
        {action}
        <ExternalButton href={url} data-resource-id={resourceId} variant="ghost" size="md" className="px-3" aria-label={`${openLabel}: ${title} (${newTabLabel})`}>
          <ArrowUpRight aria-hidden />
        </ExternalButton>
      </div>
    </article>
  );
}
