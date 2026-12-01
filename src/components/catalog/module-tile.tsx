import Link from "next/link";
import { cn } from "@/lib/cn";

export type ModuleTileProps = {
  href: string;
  id: string;
  code: string;
  name: string;
  meta: string;
  /** Drive count, shown as a number on the tile; `countLabel` ("6 drives") is read by screen readers. */
  count: number;
  countLabel: string;
  empty?: boolean;
  badge?: React.ReactNode;
  /** Overlay control (favorite star). Rendered outside the link: no nested interactive elements. */
  action?: React.ReactNode;
};

/** Module code in DM Mono over a soft blue corner glow (no image to download). Lifts 2 px on hover. */
export function ModuleTile({ href, code, name, meta, count, countLabel, empty, badge, action }: ModuleTileProps) {
  return (
    <div className="relative">
      <Link href={href} className="group flex flex-col gap-2 rounded-2xl outline-offset-4">
        <span className="tile-face relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl transition-transform duration-200 ease-(--ease-out-soft) group-hover:-translate-y-0.5 motion-reduce:transform-none">
          <span className="px-3 text-center font-mono text-xl font-medium tracking-tight break-all text-fg md:text-2xl">{code}</span>
          <span className={cn("absolute end-2 bottom-2 rounded-md bg-surface px-1.5 py-0.5 font-mono text-xs shadow-inset", empty ? "text-fg-muted opacity-80" : "text-fg-muted")}><span aria-hidden>{count}</span><span className="sr-only">{countLabel}</span></span>
        </span>
        <span className="flex flex-col gap-0.5 px-0.5">
          <span className="line-clamp-2 text-sm text-fg">{name}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-fg-muted">
            {meta}
            {badge}
          </span>
        </span>
      </Link>
      {action && <div className="absolute end-1 top-1">{action}</div>}
    </div>
  );
}
