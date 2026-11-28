"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/** Sidebar link with "you are here" state. `exact` for the home link. */
export function NavItem({ href, exact, icon, children }: { href: string; exact?: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors duration-150 [&_svg]:size-4 [&_svg]:shrink-0",
        active
          ? "bg-linear-to-r from-surface-3 to-transparent text-fg shadow-inset rtl:bg-linear-to-l [&_svg]:text-accent-text"
          : "text-fg-muted hover:bg-surface-2 hover:text-fg",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
