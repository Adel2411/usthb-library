import Link from "next/link";
import { cn } from "@/lib/cn";

// Cool hue pairs (rgb channels) for deterministic, image-free tiles. docs/08-design-system.md §4.4.
const tones = [
  ["0 161 227", "56 189 248"],
  ["34 211 238", "20 184 166"],
  ["20 184 166", "16 185 129"],
  ["99 102 241", "0 161 227"],
  ["56 189 248", "129 140 248"],
  ["139 92 246", "99 102 241"],
  ["100 116 139", "56 189 248"],
  ["71 85 105", "20 184 166"],
] as const;

export function toneFor(seed: string): (typeof tones)[number] {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return tones[Math.abs(hash) % tones.length] ?? tones[0];
}

export type ModuleTileProps = {
  href: string;
  id: string;
  code: string;
  name: string;
  meta: string;
  /** e.g. "6 ressources"; muted when the module has none. */
  countLabel: string;
  empty?: boolean;
  badge?: React.ReactNode;
  /** Overlay control (favorite star). Rendered outside the link: no nested interactive elements. */
  action?: React.ReactNode;
};

export function ModuleTile({
  href,
  id,
  code,
  name,
  meta,
  countLabel,
  empty,
  badge,
  action,
}: ModuleTileProps) {
  const [a, b] = toneFor(id);
  return (
    <div className="relative">
      <Link
        href={href}
        className="group flex flex-col gap-2 rounded-lg outline-offset-4"
      >
        <span
          style={{ "--tile-a": a, "--tile-b": b } as React.CSSProperties}
          className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border border-line bg-surface bg-[radial-gradient(120%_90%_at_0%_0%,rgb(var(--tile-a)/var(--tile-alpha-a)),transparent_60%),radial-gradient(100%_80%_at_100%_100%,rgb(var(--tile-b)/var(--tile-alpha-b)),transparent_55%)] shadow-inset transition-colors duration-150 group-hover:border-line-strong"
        >
          <span className="px-3 text-center font-mono text-xl font-medium tracking-tight break-all text-fg md:text-2xl lg:text-3xl">
            {code}
          </span>
          <span
            className={cn(
              "absolute end-2 bottom-2 rounded-sm bg-overlay px-1.5 py-0.5 font-mono text-xs backdrop-blur",
              empty ? "text-fg-subtle" : "text-fg-muted",
            )}
          >
            {countLabel}
          </span>
        </span>
        <span className="flex flex-col gap-0.5 px-0.5">
          <span className="line-clamp-2 text-sm text-fg">{name}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-fg-subtle">
            {meta}
            {badge}
          </span>
        </span>
      </Link>
      {action && <div className="absolute end-1.5 top-1.5">{action}</div>}
    </div>
  );
}
