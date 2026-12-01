import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function YearCard({ href, label, badge, meta }: { href: string; label: string; badge?: string; meta: string }) {
  return (
    <Link href={href} className="group flex flex-col gap-3 row-surface rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
      <span className="flex items-center justify-between gap-2">
        <span className="font-mono text-2xl text-fg">{label}</span>
        <ArrowRight aria-hidden className="size-4 text-fg-muted transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.75} />
      </span>
      <span className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
        {badge && <span className="tag">{badge}</span>}
        {meta}
      </span>
    </Link>
  );
}
