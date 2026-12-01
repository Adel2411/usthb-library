import { Flag } from "lucide-react";
import Link from "next/link";

/** "Wrong or outdated? Report it" at the end of a page, out of the way of the title (UX audit). */
export function ReportLine({ href, label, note }: { href: string; label: string; note?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-sm text-fg-muted">
      {note && <span>{note}</span>}
      <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-accent-text underline-offset-4 hover:underline">
        <Flag aria-hidden className="size-4" strokeWidth={1.75} />
        {label}
      </Link>
    </p>
  );
}
