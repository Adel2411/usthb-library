import type { ResourceType } from "@/lib/content/schemas";
import { cn } from "@/lib/cn";

/** Colored dot + label. Color is decorative; the label always carries the meaning. */
export function TypeChip({ type, label, className }: { type: ResourceType; label: string; className?: string }) {
  return (
    <span
      style={{ "--chip": `var(--type-${type})` } as React.CSSProperties}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-sm bg-[color-mix(in_srgb,var(--chip)_10%,transparent)] px-2 text-xs font-medium text-[var(--chip)]",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-[var(--chip)]" />
      {label}
    </span>
  );
}
