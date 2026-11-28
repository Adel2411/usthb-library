import { ArrowUpRight, FolderOpen } from "lucide-react";
import { ExternalButton } from "@/components/ui/button";
import { YearBadge } from "@/components/ui/year-badge";

export function CollectionCard({
  resourceId,
  title,
  scope,
  url,
  academicYear,
  openLabel,
  newTabLabel,
  action,
}: {
  resourceId: string;
  title: string;
  scope: string;
  url: string;
  academicYear?: string;
  openLabel: string;
  newTabLabel: string;
  action?: React.ReactNode;
}) {
  return (
    <article className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-inset">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-accent-text"
      >
        <FolderOpen className="size-5" strokeWidth={1.5} />
      </span>
      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
        <h3 className="text-sm text-fg">{title}</h3>
        <p className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
          {scope}
          {academicYear && <YearBadge year={academicYear} />}
        </p>
      </div>
      {/* On phones the actions wrap onto their own row, aligned to the end. */}
      <div className="ms-auto flex items-center gap-1">
        {action}
        <ExternalButton
          href={url}
          data-resource-id={resourceId}
          size="sm"
          aria-label={`${openLabel}: ${title} (${newTabLabel})`}
        >
          {openLabel}
          <ArrowUpRight aria-hidden />
        </ExternalButton>
      </div>
    </article>
  );
}
