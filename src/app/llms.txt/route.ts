import { site } from "@/config/site";
import { trackLabel } from "@/features/catalog/labels";
import { getFaculties, getTracks } from "@/lib/content/queries";

export const dynamic = "force-static";

/** llms.txt (llmstxt.org): a plain summary for AI answer engines. Same layout as Edtly's. */
export function GET() {
  const tracks = getFaculties().flatMap((f) =>
    getTracks(f.id, { includeArchived: false }).map((t) => `- [${trackLabel(t)}](${site.url}/en/${f.id}/${t.id}/): every module of the track, by year and semester`),
  );
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "A free, offline-ready catalog of Google Drive resources (lectures, TD, TP, past exams and solutions) shared by USTHB students, starting with Computer Science. No account, no ads, no trackers. Available in English (/en/) and French (/fr/).",
    "",
    "## Pages",
    "",
    `- [Home](${site.url}/en/): search every module and resource`,
    `- [Browse](${site.url}/en/browse/): pick a year, then a track`,
    `- [Contribute](${site.url}/en/contribute/): share a Google Drive link through the form`,
    `- [About](${site.url}/en/about/): how the library works`,
    "",
    "## Tracks",
    "",
    ...tracks,
    "",
    "## Data",
    "",
    `- [Catalog JSON](${site.url}/data/catalog.json): faculties, tracks, modules and resources`,
    `- [Sitemap](${site.url}/sitemap.xml)`,
    "",
    "## Related",
    "",
    "- [Edtly](https://edtly.microclub.info/en): the USTHB Computer Science timetable, from the same family of apps",
    "",
    `Made by ${site.author.name} (${site.author.url}). Source: ${site.repository}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
