import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function YearCard({ href, label, badge, meta }: { href: string; label: string; badge?: string; meta: string }) {
  return (
    <Link href={href} className="group flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 shadow-inset transition-colors duration-150 hover:border-line-strong">
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-2xl text-fg">{label}</span>
        <ArrowRight aria-hidden className="size-4 text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100" strokeWidth={1.75} />
      </span>
      <span className="flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
        {badge && <span className="rounded-sm bg-surface-2 px-1.5 py-0.5 text-fg-muted">{badge}</span>}
        {meta}
      </span>
    </Link>
  );
}
