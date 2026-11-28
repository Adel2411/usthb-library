"use client";

import { Star } from "lucide-react";
import { useI18n } from "@/i18n/i18n-provider";
import { cn } from "@/lib/cn";
import { useStoredValue } from "@/lib/storage";
import { favorites, toggleFavorite, type Favorites } from "./stores";

/** Star toggle for a module or resource. `label` names the item for screen readers. */
export function FavoriteButton({ kind, id, label, className }: { kind: keyof Favorites; id: string; label: string; className?: string }) {
  const { messages } = useI18n();
  const active = useStoredValue(favorites)[kind].includes(id);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${active ? messages.favorites.remove : messages.favorites.add} — ${label}`}
      title={active ? messages.favorites.remove : messages.favorites.add}
      onClick={() => toggleFavorite(kind, id)}
      className={cn(
        "flex size-11 items-center justify-center rounded-md transition-colors duration-150 hover:bg-surface-2",
        active ? "text-warning" : "text-fg-subtle hover:text-fg",
        className,
      )}
    >
      <Star aria-hidden className="size-4" strokeWidth={1.75} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
