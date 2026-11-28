"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const isActive = (pathname: string, href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

/** Top-bar link (tablet/desktop) with "you are here" state. */
export function TopNavLink({ href, exact, children }: { href: string; exact?: boolean; children: React.ReactNode }) {
  const active = isActive(usePathname(), href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("flex h-10 items-center rounded-md px-3 text-sm transition-colors duration-150", active ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg")}
    >
      {children}
    </Link>
  );
}

/** Bottom tab bar item (phones): icon + label, full-height touch target. */
export function TabLink({ href, exact, icon, children }: { href: string; exact?: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  const active = isActive(usePathname(), href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors duration-150 [&_svg]:size-5",
        active ? "text-accent-text" : "text-fg-subtle hover:text-fg",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
