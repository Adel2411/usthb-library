"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format } from "@/i18n/format";
import { useI18n } from "@/i18n/i18n-provider";

/**
 * On a shared (inherited) year page opened from a specialty, e.g. L1 via ACAD (?from=licence-acad),
 * offer a way back. Query params are read client-side: the page itself is static.
 */
export function FromTrackNote({ tracks }: { tracks: { id: string; label: string; href: string }[] }) {
  const { messages } = useI18n();
  const from = useSearchParams().get("from");
  const track = tracks.find((t) => t.id === from);
  if (!track) return null;
  return (
    <Link href={track.href} className="inline-flex items-center gap-1.5 text-sm text-accent-text hover:underline">
      <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" strokeWidth={1.75} />
      {format(messages.catalog.backTo, { track: track.label })}
    </Link>
  );
}
