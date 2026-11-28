import { ArrowUpRight, FolderOpen } from "lucide-react";
import { ExternalButton } from "@/components/ui/button";
import { YearBadge } from "@/components/ui/year-badge";

export function CollectionCard({ title, scope, url, academicYear, openLabel, newTabLabel }: {
  title: string;
  scope: string;
  url: string;
  academicYear?: string;
  openLabel: string;
  newTabLabel: string;
}) {
  return (
    <article className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-inset">
      <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-accent-text">
        <FolderOpen className="size-5" strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="truncate text-sm text-fg">{title}</h3>
        <p className="flex items-center gap-2 text-xs text-fg-subtle">
          {scope}
          {academicYear && <YearBadge year={academicYear} />}
        </p>
      </div>
      <ExternalButton href={url} size="sm" aria-label={`${openLabel} — ${title} (${newTabLabel})`}>
        {openLabel}
        <ArrowUpRight aria-hidden />
      </ExternalButton>
    </article>
  );
}
