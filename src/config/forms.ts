// Google Forms configuration (docs/05-contribution-pipeline.md). Public by nature: IDs appear in the form HTML.
// Until the project forms exist (track B2), `url` is null and the site links to the Contribute page instead.
// To fill in: open each form → ⋮ → "Get pre-filled link", enter dummy values, copy the entry.N ids.

export const forms = {
  submit: {
    url: null as string | null, // "https://docs.google.com/forms/d/e/<FORM_A_ID>/viewform"
    fields: {
      moduleId: "entry.0",
      track: "entry.0",
      year: "entry.0",
      semester: "entry.0",
      moduleName: "entry.0",
      scope: "entry.0",
    },
  },
  report: {
    url: null as string | null, // "https://docs.google.com/forms/d/e/<FORM_B_ID>/viewform"
    fields: { resourceId: "entry.0", resourceUrl: "entry.0" },
  },
};

/**
 * Exact option labels used in Form A, in English. The site pre-fills them and the sync script reads them back,
 * so the Google Form must use these strings verbatim. Full list: /data/form-options.txt (docs/17-google-forms-setup.md).
 */
export const formOptions = {
  scope: { module: "One module", collection: "A whole year or track" },
  wholeYear: "Whole year",
  otherTrack: "Other",
  types: {
    Lectures: "cours",
    "Tutorials (TD)": "td",
    "Labs (TP)": "tp",
    Exams: "examens",
    Solutions: "corriges",
    Summaries: "resumes",
    Projects: "projets",
    Books: "livres",
    Other: "autre",
  },
  languages: { French: "fr", English: "en" },
  academicYearExtras: ["Several years", "Not sure"],
} as const;

/** Academic year options, newest first: "2026-2027" … "2015-2016". */
export function academicYearOptions(newest = 2026, oldest = 2015): string[] {
  return Array.from({ length: newest - oldest + 1 }, (_, i) => `${newest - i}-${newest - i + 1}`);
}
