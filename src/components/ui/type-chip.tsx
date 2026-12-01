import type { ResourceType } from "@/lib/content/schemas";
import { cn } from "@/lib/cn";

/** Content type label. Shown only when it tells rows apart; the label carries the meaning. */
export function TypeChip({ type, label, className }: { type: ResourceType; label: string; className?: string }) {
  return (
    <span data-type={type} className={cn("tag", className)}>
      {label}
    </span>
  );
}
