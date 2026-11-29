import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  md: "h-11 ps-3.5 pe-10 text-md",
  sm: "h-9 ps-3 pe-9 text-sm",
} as const;

/**
 * Native <select> (keeps the phone's own picker on Android and iOS) with the design system's look:
 * no browser chrome, custom chevron, focus ring, disabled state. Options render in the theme's colors.
 */
export function Select({ size = "md", className, children, ...props }: Omit<ComponentProps<"select">, "size"> & { size?: keyof typeof sizes }) {
  return (
    <span className={cn("relative flex items-center", className)}>
      <select
        className={cn(
          "w-full cursor-pointer appearance-none rounded-md border border-line-strong bg-surface-2 text-fg transition-colors duration-150 hover:border-fg-subtle focus-visible:border-brand-500 disabled:cursor-not-allowed disabled:opacity-50 [&>option]:bg-surface [&>option]:text-fg",
          sizes[size],
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden strokeWidth={1.75} className={cn("pointer-events-none absolute end-3 text-fg-subtle", size === "md" ? "size-4" : "size-3.5")} />
    </span>
  );
}
