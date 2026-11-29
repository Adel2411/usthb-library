// Content schemas. Spec: docs/04-data-model.md.
// Imported by the build (Next.js) and by node scripts, so relative imports keep the .ts extension.
import { z } from "zod";

export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be kebab-case ASCII");

export const locales = ["fr", "en"] as const;
export const Locale = z.enum(locales);
export type Locale = z.infer<typeof Locale>;

/** French required, English optional (falls back to French). */
export const LocalizedText = z.object({
  fr: z.string().trim().min(1),
  en: z.string().trim().min(1).optional(),
});
export type LocalizedText = z.infer<typeof LocalizedText>;

export const Status = z.enum(["active", "archived"]);
export const Confidence = z.enum(["confirmed", "inferred", "unknown"]);
export const Program = z.enum(["licence", "master", "ingenieur"]);
export type Program = z.infer<typeof Program>;
export const TeachingUnit = z.enum(["UEF", "UEM", "UED", "UET"]);

export const yearSemesters = {
  l1: ["s1", "s2"],
  l2: ["s3", "s4"],
  l3: ["s5", "s6"],
  m1: ["s1", "s2"],
  m2: ["s3", "s4"],
  ing1: ["s1", "s2"],
  ing2: ["s3", "s4"],
  ing3: ["s5", "s6"],
  ing4: ["s7", "s8"],
  ing5: ["s9", "s10"],
} as const;
export type YearId = keyof typeof yearSemesters;
export const YearId = z.enum(Object.keys(yearSemesters) as [YearId, ...YearId[]]);
export const SemesterId = z.enum(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"]);
export type SemesterId = z.infer<typeof SemesterId>;

export const programYears = {
  licence: ["l1", "l2", "l3"],
  master: ["m1", "m2"],
  ingenieur: ["ing1", "ing2", "ing3", "ing4", "ing5"],
} as const satisfies Record<Program, readonly YearId[]>;

// ---------- Taxonomy ----------

export const FacultyEntry = z.object({
  id: Id,
  name: LocalizedText,
  short: LocalizedText,
  status: Status.default("active"),
});
export const FacultyRegistry = z.array(FacultyEntry).min(1);

export const Faculty = z.object({
  id: Id,
  name: LocalizedText,
  departments: z.array(z.object({ id: Id, code: z.string().min(1), name: LocalizedText })),
  programs: z.array(
    z.object({
      id: Program,
      name: LocalizedText,
      description: LocalizedText.optional(),
      trackOrder: z.array(Id).min(1),
    }),
  ),
  links: z.array(z.object({ label: LocalizedText, url: z.url() })).default([]),
});
export type Faculty = z.infer<typeof Faculty>;

export const ModuleDef = z.object({
  id: Id,
  code: z.string().trim().min(1),
  name: LocalizedText,
  aliases: z.array(z.string().trim().min(1)).default([]),
  unit: TeachingUnit.optional(),
  credits: z.number().int().positive().optional(),
  coefficient: z.number().int().positive().optional(),
  confidence: Confidence.default("confirmed"),
  status: Status.default("active"),
});
export type ModuleDef = z.infer<typeof ModuleDef>;

export const ModuleRef = z.object({ ref: Id });
export const ModuleEntry = z.union([ModuleDef, ModuleRef]);

export const Track = z
  .object({
    id: Id,
    program: Program,
    code: z.string().trim().min(1),
    name: LocalizedText,
    department: Id.optional(),
    status: Status.default("active"),
    mode: z.enum(["presential", "distance"]).default("presential"),
    inherits: z.array(z.object({ year: YearId, from: Id })).default([]),
    years: z.array(
      z.object({
        id: YearId,
        semesters: z.array(z.object({ id: SemesterId, modules: z.array(ModuleEntry) })),
      }),
    ),
  })
  .superRefine((track, ctx) => {
    const allowed: readonly YearId[] = programYears[track.program];
    const seen = new Set<string>();
    const check = (year: YearId, path: (string | number)[]) => {
      if (!allowed.includes(year)) ctx.addIssue({ code: "custom", path, message: `year "${year}" is not part of program "${track.program}"` });
      if (seen.has(year)) ctx.addIssue({ code: "custom", path, message: `year "${year}" is defined twice` });
      seen.add(year);
    };
    track.inherits.forEach((inh, i) => check(inh.year, ["inherits", i, "year"]));
    track.years.forEach((year, i) => {
      check(year.id, ["years", i, "id"]);
      const order: readonly string[] = yearSemesters[year.id];
      let last = -1;
      year.semesters.forEach((sem, j) => {
        const at = order.indexOf(sem.id);
        if (at === -1) ctx.addIssue({ code: "custom", path: ["years", i, "semesters", j, "id"], message: `semester "${sem.id}" does not belong to year "${year.id}"` });
        else if (at <= last) ctx.addIssue({ code: "custom", path: ["years", i, "semesters", j, "id"], message: "semesters must be unique and in order" });
        last = Math.max(last, at);
      });
    });
  });
export type Track = z.infer<typeof Track>;

// ---------- Resources ----------

export const resourceTypes = ["cours", "td", "tp", "examens", "corriges", "beskri", "resumes", "projets", "livres", "autre"] as const;
export const ResourceType = z.enum(resourceTypes);
export type ResourceType = z.infer<typeof ResourceType>;

export const ResourceTarget = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("module"), moduleId: Id }),
  z.object({ kind: z.literal("collection"), trackId: Id, year: YearId.optional(), semester: SemesterId.optional() }),
]);
export type ResourceTarget = z.infer<typeof ResourceTarget>;

export const AcademicYear = z
  .string()
  .regex(/^20\d{2}-20\d{2}$/)
  .refine((v) => Number(v.slice(5)) === Number(v.slice(0, 4)) + 1, "second year must follow the first");

export const Resource = z.object({
  id: z.string().regex(/^res_[a-z0-9]{10}$/),
  faculty: Id,
  target: ResourceTarget,
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(500).optional(),
  url: z.url({ protocol: /^https$/ }),
  driveId: z.string().regex(/^[A-Za-z0-9_-]{10,}$/),
  driveType: z.enum(["folder", "file", "doc", "unknown"]),
  academicYear: AcademicYear.optional(),
  types: z.array(ResourceType).min(1),
  languages: z.array(z.enum(["fr", "en"])).default(["fr"]),
  contributor: z.string().trim().max(60).optional(),
  addedAt: z.iso.date(),
  status: z.enum(["active", "reported"]).default("active"),
});
export type Resource = z.infer<typeof Resource>;

/**
 * A module created from an approved contribution (Sheet column module_name), for courses the official
 * programme lists don't have. Generated by scripts/sync-resources.ts; never edited by hand. Moving one
 * into a track YAML with the same id makes the YAML definition win.
 */
export const ContributedModule = z.object({
  id: Id,
  code: z.string().trim().min(1).max(24),
  name: LocalizedText,
  track: Id,
  year: YearId,
  semester: SemesterId,
  addedAt: z.iso.date(),
});
export type ContributedModule = z.infer<typeof ContributedModule>;

export const ContributedFile = z.object({
  generated: z.literal(true),
  faculty: Id,
  modules: z.array(ContributedModule),
});
export type ContributedFile = z.infer<typeof ContributedFile>;

export const ResourceFile = z.object({
  generated: z.literal(true),
  faculty: Id,
  syncedAt: z.iso.datetime().nullable(),
  count: z.number().int().nonnegative(),
  resources: z.array(Resource),
});
export type ResourceFile = z.infer<typeof ResourceFile>;
