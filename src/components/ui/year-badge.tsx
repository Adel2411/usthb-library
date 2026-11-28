/** Academic year in compact mono form: "2024-2025" → "2024-25". */
export function YearBadge({ year }: { year: string }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-sm border border-line px-1.5 font-mono text-xs text-fg-muted" title={year}>
      {year.slice(0, 5)}
      {year.slice(7)}
    </span>
  );
}
