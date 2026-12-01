// Presentation rules for resource lists (UX audit, docs/design/halo-redesign.html §2). Pure, unit-tested.
import type { ResourceType } from "@/lib/content/schemas";

export type DriveKind = "folder" | "file" | "doc" | "unknown";

export type ListedResource = {
  id: string;
  title: string;
  url: string;
  types: ResourceType[];
  driveType: DriveKind;
  academicYear?: string;
  contributor?: string;
  addedAt?: string;
  reported: boolean;
};

/** One row on screen: true duplicates (same title and year) merge into one row with several sources. */
export type ResourceGroup = ListedResource & { sources: { id: string; url: string; contributor?: string }[] };

const key = (r: ListedResource) => `${r.title.trim().toLowerCase()}|${r.academicYear ?? ""}`;

/** Merge rows that share a title and academic year, keeping the first row's position. */
export function groupDuplicates(resources: ListedResource[]): ResourceGroup[] {
  const groups = new Map<string, ResourceGroup>();
  for (const r of resources) {
    const k = key(r);
    const existing = groups.get(k);
    const source = { id: r.id, url: r.url, contributor: r.contributor };
    if (existing) {
      existing.sources.push(source);
      existing.types = [...new Set([...existing.types, ...r.types])];
      existing.reported &&= r.reported;
    } else groups.set(k, { ...r, sources: [source] });
  }
  return [...groups.values()];
}

/** Lectures, tutorials and exams together: a whole module drive. 89% of resources are bundles. */
export const isBundle = (types: readonly ResourceType[]) => types.includes("cours") && types.includes("td") && types.includes("examens");

const typeSet = (types: readonly ResourceType[]) => [...types].sort().join(" ");

/** Type chips only help when rows differ. When every row carries the same set, hide them all. */
export const typesDistinguish = (rows: readonly { types: readonly ResourceType[] }[]) => new Set(rows.map((r) => typeSet(r.types))).size > 1;

export const resourceFilters = ["all", "exams", "solutions"] as const;
export type ResourceFilter = (typeof resourceFilters)[number];

export function matchesFilter(types: readonly ResourceType[], filter: ResourceFilter): boolean {
  if (filter === "exams") return types.includes("examens");
  if (filter === "solutions") return types.includes("corriges");
  return true;
}

/** Rows with a known academic year first (newest first), unknown years last. Stable otherwise. */
export function yearUnknownLast<T extends { academicYear?: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => Number(!a.academicYear) - Number(!b.academicYear));
}
