import { ArrowUpRight } from "lucide-react";
import { ExternalButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { YearBadge } from "@/components/ui/year-badge";

export type ResourceRowProps = {
  /** Used to record "recently opened" (see features/recents). */
  resourceId: string;
  title: string;
  url: string;
  /** Short label of what the drive holds ("Full module drive", type chips). Omitted when it would repeat on every row. */
  tag?: React.ReactNode;
  /** What tells this row apart: "Folder · ACAD B", "File · 3 sources". */
  meta?: string;
  academicYear?: string;
  yearUnknownLabel: string;
  reportedLabel?: string;
  openLabel: string;
  newTabLabel: string;
  /** Favorite star and the ⋯ menu. */
  actions?: React.ReactNode;
};

/** One drive. Solid surface (no blur): rows repeat, so they stay cheap on mid-range phones. */
export function ResourceRow({ resourceId, title, url, tag, meta, academicYear, yearUnknownLabel, reportedLabel, openLabel, newTabLabel, actions }: ResourceRowProps) {
  return (
    <article className="row-surface grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-2xl p-3 md:grid-cols-[9rem_minmax(0,1fr)_6rem_auto] md:gap-x-4 md:px-4">
      <div className="col-span-2 flex flex-wrap items-center gap-1.5 md:col-span-1">{tag}</div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h3 className="text-base font-medium text-fg">{title}</h3>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
          {meta && <span>{meta}</span>}
          <span className="md:hidden">{academicYear ? <YearBadge year={academicYear} /> : <YearBadge unknown={yearUnknownLabel} />}</span>
          {reportedLabel && <Notice kind="reported">{reportedLabel}</Notice>}
        </p>
      </div>
      <div className="hidden md:block">{academicYear ? <YearBadge year={academicYear} /> : <YearBadge unknown={yearUnknownLabel} />}</div>
      <div className="flex items-center gap-1 justify-self-end">
        {actions}
        <ExternalButton href={url} data-resource-id={resourceId} variant="primary" size="md" aria-label={`${openLabel}: ${title} (${newTabLabel})`}>
          {openLabel}
          <ArrowUpRight aria-hidden />
        </ExternalButton>
      </div>
    </article>
  );
}
