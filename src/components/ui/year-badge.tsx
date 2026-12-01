import { cn } from "@/lib/cn";

/** Academic year in compact mono form ("2024-2025" → "2024–25"), or an explicit "Year unknown" badge. */
export function YearBadge({ year, unknown }: { year: string; unknown?: undefined } | { year?: undefined; unknown: string }) {
  return (
    <span
      className={cn("inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-md px-1.5 font-mono text-xs", year ? "text-fg-muted" : "border border-dashed border-line-strong text-fg-muted")}
      title={year}
    >
      {year ? `${year.slice(0, 4)}–${year.slice(7)}` : unknown}
    </span>
  );
}
