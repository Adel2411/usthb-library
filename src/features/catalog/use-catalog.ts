"use client";

import { useEffect, useState } from "react";
import type { Catalog } from "@/lib/content/catalog";
import { withBase } from "@/lib/base-path";

let catalogPromise: Promise<Catalog> | undefined;

/** Fetch /data/catalog.json once per session (cached by the service worker in Phase 7). */
export function loadCatalog(): Promise<Catalog> {
  catalogPromise ??= fetch(withBase("/data/catalog.json")).then((res) => {
    if (!res.ok) throw new Error(`catalog: HTTP ${res.status}`);
    return res.json() as Promise<Catalog>;
  });
  catalogPromise.catch(() => (catalogPromise = undefined));
  return catalogPromise;
}

/** `enabled` lets callers skip the request when there is nothing to show (empty favorites…). */
export function useCatalog(enabled = true): { catalog: Catalog | null; failed: boolean } {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled || catalog) return;
    let alive = true;
    loadCatalog().then(
      (c) => {
        if (alive) setCatalog(c);
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [enabled, catalog]);
  return { catalog, failed };
}

/** Primary display context of a module: "L2 ACAD · S4" (first track slot in catalog order). */
export function moduleContext(catalog: Catalog, moduleId: string): string {
  for (const t of catalog.tracks)
    for (const y of t.y) {
      if (y.from) continue;
      for (const s of y.s) if (s.m.includes(moduleId)) return `${y.id.toUpperCase()} ${t.c} · ${s.id.toUpperCase()}`;
    }
  return "";
}

export const moduleFaculty = (catalog: Catalog, moduleId: string) => catalog.modules[moduleId]?.f ?? "";

const courseKey = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Other modules teaching the same course in other tracks or programs (same French or English name),
 * e.g. Compilation in L3 ACAD, L3 ISIL and ING3 SOFT. A subject Drive can go on all of them.
 */
export function sameCourseModules(catalog: Catalog, moduleId: string): string[] {
  const mod = catalog.modules[moduleId];
  if (!mod) return [];
  const keys = new Set([mod.n.fr, mod.n.en ?? ""].map(courseKey).filter((k) => k.length > 2));
  return Object.entries(catalog.modules)
    .filter(([id, m]) => id !== moduleId && [m.n.fr, m.n.en ?? ""].some((n) => keys.has(courseKey(n))))
    .map(([id]) => id);
}
