import { AlertTriangle, Archive, HelpCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const kinds = {
  unconfirmed: { Icon: HelpCircle, className: "text-fg-subtle" },
  archived: { Icon: Archive, className: "text-fg-muted" },
  reported: { Icon: AlertTriangle, className: "text-warning" },
} as const;

export function Notice({ kind, children, className }: { kind: keyof typeof kinds; children: React.ReactNode; className?: string }) {
  const { Icon, className: tone } = kinds[kind];
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs", tone, className)}>
      <Icon aria-hidden className="size-3.5" strokeWidth={1.75} />
      {children}
    </span>
  );
}
