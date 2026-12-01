import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const sizes = {
  md: "h-11 ps-4 pe-12 text-md",
  sm: "h-11 ps-4 pe-10 text-sm",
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
          "w-full cursor-pointer appearance-none rounded-xl bg-[var(--glass)] text-fg shadow-[inset_0_0_0_1px_var(--hairline)] transition-shadow duration-150 hover:shadow-[inset_0_0_0_1px_var(--line-strong)] disabled:cursor-not-allowed disabled:opacity-50 [&>option]:bg-surface [&>option]:text-fg",
          sizes[size],
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden strokeWidth={1.75} className={cn("pointer-events-none absolute text-fg-muted", size === "md" ? "end-4 size-4" : "end-3 size-3.5")} />
    </span>
  );
}
