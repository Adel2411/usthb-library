import { academicYearOptions, formOptions } from "@/config/forms";
import { trackLabel } from "@/features/catalog/labels";
import { getFaculties, getTracks } from "@/lib/content/queries";
import { programYears } from "@/lib/content/schemas";

export const dynamic = "force-static";

/** Exact option labels to paste into Google Form A (track B2). Prefilled links depend on them. */
export function GET() {
  const tracks = getFaculties().flatMap((f) => getTracks(f.id, { includeArchived: false }).map(trackLabel));
  const years = [...programYears.licence, ...programYears.ingenieur, ...programYears.master].map((y) => y.toUpperCase());
  const semesters = [...Array.from({ length: 10 }, (_, i) => `S${i + 1}`), formOptions.wholeYear];
  const block = (title: string, items: string[]) => `# ${title}\n${items.join("\n")}\n`;
  const body = [
    block("Track (dropdown)", [...tracks, formOptions.otherTrack]),
    block("Year (dropdown)", years),
    block("Semester (dropdown)", semesters),
    block("This link covers (multiple choice)", Object.values(formOptions.scope)),
    block("What it contains (checkboxes)", Object.keys(formOptions.types)),
    block("Academic year (dropdown)", [...academicYearOptions(), ...formOptions.academicYearExtras]),
    block("Language (checkboxes)", Object.keys(formOptions.languages)),
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
