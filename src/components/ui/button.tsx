import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-action text-on-action hover:bg-action-hover active:bg-action-hover",
  secondary: "bg-[var(--glass)] text-fg shadow-[inset_0_0_0_1px_var(--hairline)] hover:bg-surface-3",
  ghost: "text-fg-muted hover:bg-[var(--glass)] hover:text-fg",
  danger: "border border-danger/40 text-danger hover:bg-danger/10",
};
const sizes: Record<Size, string> = {
  sm: "min-h-11 gap-1.5 px-3.5 text-sm",
  md: "min-h-11 gap-2 px-4 text-sm",
  lg: "min-h-12 gap-2 px-5 text-base",
};

export function buttonClass({ variant = "secondary", size = "md" }: { variant?: Variant; size?: Size } = {}) {
  return cn(
    "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-xl font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
    variants[variant],
    sizes[size],
  );
}

type Style = { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & Style) {
  return <button type={type} className={cn(buttonClass({ variant, size }), className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Style) {
  return <Link className={cn(buttonClass({ variant, size }), className)} {...props} />;
}

/** External link styled as a button; always opens in a new tab safely. */
export function ExternalButton({ variant, size, className, ...props }: Omit<ComponentProps<"a">, "target" | "rel"> & Style) {
  return <a target="_blank" rel="noopener noreferrer" className={cn(buttonClass({ variant, size }), className)} {...props} />;
}
