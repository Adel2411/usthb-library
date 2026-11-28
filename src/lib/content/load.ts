// Reads and validates everything under content/. Node-only (fs); used by the build (via queries.ts),
// scripts/validate-content.ts and tests. Throws ContentError listing every problem found.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { z } from "zod";
import { buildFacultyContent, ContentError, type Content } from "./model.ts";
import { Faculty, FacultyRegistry, ResourceFile, Track } from "./schemas.ts";

export type LoadOptions = {
  /** Repository root (defaults to cwd). */
  root?: string;
  /** Read resources from tests/fixtures instead of content/resources (dev/test only). */
  fixtures?: boolean;
};

function parseFile<S extends z.ZodType>(schema: S, file: string, data: unknown, issues: string[]): z.infer<S> | null {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  for (const issue of result.error.issues) issues.push(`${file} › ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  return null;
}

function readYaml(file: string, label: string, issues: string[]): unknown {
  try {
    return parse(readFileSync(file, "utf8"));
  } catch (error) {
    issues.push(`${label}: ${(error as Error).message.split("\n")[0]}`);
    return undefined;
  }
}

export function loadContent({ root = process.cwd(), fixtures = false }: LoadOptions = {}): Content {
  const issues: string[] = [];
  const dir = join(root, "content");
  const rel = (p: string) => p.slice(root.length + 1);

  const registryFile = join(dir, "faculties.yaml");
  const registry = parseFile(FacultyRegistry, rel(registryFile), readYaml(registryFile, rel(registryFile), issues), issues) ?? [];
  const content: Content = { faculties: registry, byFaculty: new Map() };

  for (const entry of registry.filter((f) => f.status === "active")) {
    const facultyDir = join(dir, "faculties", entry.id);
    const facultyFile = join(facultyDir, "faculty.yaml");
    const faculty = parseFile(Faculty, rel(facultyFile), readYaml(facultyFile, rel(facultyFile), issues), issues);
    if (!faculty) continue;
    if (faculty.id !== entry.id) issues.push(`${rel(facultyFile)}: id "${faculty.id}" does not match folder "${entry.id}"`);

    const tracksDir = join(facultyDir, "tracks");
    const tracks = readdirSync(tracksDir)
      .filter((f) => f.endsWith(".yaml"))
      .sort()
      .flatMap((f) => {
        const file = join(tracksDir, f);
        const track = parseFile(Track, rel(file), readYaml(file, rel(file), issues), issues);
        if (track && `${track.id}.yaml` !== f) issues.push(`${rel(file)}: id "${track.id}" does not match file name`);
        return track ? [track] : [];
      });

    const resourcesFile = fixtures
      ? join(root, "tests", "fixtures", "resources", `${entry.id}.json`)
      : join(dir, "resources", `${entry.id}.json`);
    let resources: z.infer<typeof ResourceFile>["resources"] = [];
    if (existsSync(resourcesFile)) {
      const file = parseFile(ResourceFile, rel(resourcesFile), JSON.parse(readFileSync(resourcesFile, "utf8")), issues);
      if (file) {
        if (file.count !== file.resources.length) issues.push(`${rel(resourcesFile)}: count ${file.count} ≠ ${file.resources.length} resources`);
        resources = file.resources;
      }
    } else if (!fixtures) {
      issues.push(`${rel(resourcesFile)}: missing (run the sync or commit an empty generated file)`);
    }

    const built = buildFacultyContent(faculty, tracks, resources);
    issues.push(...built.issues);
    content.byFaculty.set(entry.id, built.content);
  }

  if (issues.length) throw new ContentError(issues);
  return content;
}
