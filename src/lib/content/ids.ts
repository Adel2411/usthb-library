// Deterministic resource IDs and deduplication. Spec: docs/04-data-model.md §4.
import { createHash } from "node:crypto";
import type { Resource, ResourceTarget } from "./schemas.ts";

export function targetKey(target: ResourceTarget): string {
  return target.kind === "module"
    ? `module:${target.moduleId}`
    : `collection:${target.trackId}:${target.year ?? ""}:${target.semester ?? ""}`;
}

const BASE32 = "abcdefghijklmnopqrstuvwxyz234567";

export function resourceId(faculty: string, driveId: string, target: ResourceTarget): string {
  const digest = createHash("sha256").update(`${faculty}|${driveId}|${targetKey(target)}`).digest();
  let out = "";
  for (let i = 0; out.length < 10; i++) out += BASE32[(digest[i] ?? 0) % 32];
  return `res_${out}`;
}

/** Merge resources with the same ID: earliest addedAt wins, contributors and types are merged. */
export function dedupeResources(resources: Resource[]): Resource[] {
  const byId = new Map<string, Resource>();
  for (const r of resources) {
    const prev = byId.get(r.id);
    if (!prev) {
      byId.set(r.id, r);
      continue;
    }
    const [first, second] = prev.addedAt <= r.addedAt ? [prev, r] : [r, prev];
    const contributors = [...new Set([first.contributor, second.contributor].flatMap((c) => c?.split(", ") ?? []))];
    byId.set(r.id, {
      ...first,
      types: [...new Set([...first.types, ...second.types])],
      ...(contributors.length ? { contributor: contributors.join(", ").slice(0, 60) } : {}),
    });
  }
  return [...byId.values()];
}

/** Stable order for generated files: target, academic year (newest first), id. */
export function sortResources(resources: Resource[]): Resource[] {
  return [...resources].sort(
    (a, b) =>
      targetKey(a.target).localeCompare(targetKey(b.target)) ||
      (b.academicYear ?? "").localeCompare(a.academicYear ?? "") ||
      a.id.localeCompare(b.id),
  );
}
