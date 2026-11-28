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
 * Exact option labels used in Form A. The prefilled values and the sync script both depend on them,
 * so the Google Form must use these strings verbatim (listed at /data/form-options.txt).
 */
export const formOptions = {
  scope: { module: "Un module / One module", collection: "Toute l'année ou tout le parcours / Whole year or track" },
  wholeYear: "Toute l'année / Whole year",
  types: {
    Cours: "cours",
    TD: "td",
    TP: "tp",
    Examens: "examens",
    Corrigés: "corriges",
    Résumés: "resumes",
    Projets: "projets",
    Livres: "livres",
    Autre: "autre",
  },
  languages: { Français: "fr", English: "en", العربية: "ar" },
} as const;
