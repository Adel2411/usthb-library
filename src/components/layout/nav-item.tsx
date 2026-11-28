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
        "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors duration-150 [&_svg]:size-4 [&_svg]:shrink-0",
        active ? "bg-surface-2 text-accent-text before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-brand-500" : "text-fg-muted hover:bg-surface-2 hover:text-fg",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
