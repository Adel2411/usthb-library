"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import Link from "next/link";
import { useState } from "react";

/** Licence / Engineering / Master switch, then that cycle's years (UX audit: no ten-pill wall on phones). */
export function CycleYears({ label, groups }: { label: string; groups: { id: string; name: string; years: { id: string; label: string; href: string }[] }[] }) {
  const [cycle, setCycle] = useState(groups[0]?.id ?? "");
  const current = groups.find((g) => g.id === cycle) ?? groups[0];
  return (
    <nav aria-label={label} className="flex flex-col gap-3">
      <p className="text-sm text-fg-muted">{label}</p>
      <ToggleGroup value={[cycle]} onValueChange={(v) => v[0] && setCycle(v[0])} aria-label={label} className="segmented w-fit">
        {groups.map((g) => (
          <Toggle key={g.id} value={g.id}>{g.name}</Toggle>
        ))}
      </ToggleGroup>
      <ul className="flex flex-wrap gap-1.5">
        {current?.years.map((y) => (
          <li key={y.id}>
            <Link href={y.href} className="chip font-mono">{y.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
