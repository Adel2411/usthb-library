"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const isActive = (pathname: string, href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

/** Sidebar link (desktop) with "you are here" state: glass fill, glow icon. */
export function SideNavLink({ href, exact, icon, children }: { href: string; exact?: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  const active = isActive(usePathname(), href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-base transition-colors duration-150 [&_svg]:size-5",
        active ? "bg-[linear-gradient(90deg,var(--glass),transparent)] text-fg shadow-[inset_0_0_0_1px_var(--hairline)] [&_svg]:text-accent-text" : "text-fg-muted hover:text-fg",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

/** Floating tab bar item (phones): icon + label, full-height touch target. */
export function TabLink({ href, exact, icon, children }: { href: string; exact?: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  const active = isActive(usePathname(), href, exact);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium transition-colors duration-150 [&_svg]:size-5",
        active ? "text-fg [&_svg]:text-accent-text" : "text-fg-muted hover:text-fg",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
