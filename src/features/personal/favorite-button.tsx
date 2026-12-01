"use client";

import { Star } from "lucide-react";
import { useI18n } from "@/i18n/i18n-provider";
import { cn } from "@/lib/cn";
import { useStoredValue } from "@/lib/storage";
import { favorites, toggleFavorite, type Favorites } from "./stores";

/** Star toggle for a module or resource. `label` names the item for screen readers. */
/** `withLabel`: a "Save" button with text (module header) instead of the bare star. */
export function FavoriteButton({ kind, id, label, className, withLabel = false }: { kind: keyof Favorites; id: string; label: string; className?: string; withLabel?: boolean }) {
  const { messages } = useI18n();
  const active = useStoredValue(favorites)[kind].includes(id);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={withLabel ? undefined : `${active ? messages.favorites.remove : messages.favorites.add}: ${label}`}
      title={active ? messages.favorites.remove : messages.favorites.add}
      onClick={() => toggleFavorite(kind, id)}
      className={cn(
        withLabel
          ? "inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--glass)] px-4 text-sm font-semibold text-fg shadow-[inset_0_0_0_1px_var(--hairline)] hover:bg-surface-3"
          : "flex size-11 items-center justify-center rounded-xl transition-colors duration-150 hover:bg-[var(--glass)]",
        active ? "[&_svg]:text-warning" : withLabel ? "" : "text-fg-muted hover:text-fg",
        className,
      )}
    >
      <Star aria-hidden className="size-4" strokeWidth={1.75} fill={active ? "currentColor" : "none"} />
      {withLabel && (active ? messages.favorites.saved : messages.favorites.save)}
    </button>
  );
}
