// Google Forms used as write-only storage (docs/05-contribution-pipeline.md). Students never see them:
// the site's own forms post here. Public by nature: these IDs appear in the form's HTML.
// Never delete a question in the Google Form: a re-created question gets a new entry ID.

export const forms = {
  submit: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLScmJX-XywJRj4wVgvauyLGNL2z10vqeVwR7bC_B49atGF32bw/formResponse",
    fields: {
      url: "entry.623225654",
      title: "entry.951470150",
      types: "entry.131479862",
      academic_year: "entry.1638027595",
      languages: "entry.1222424712",
      scope: "entry.1348715560",
      module_id: "entry.1773897947",
      track: "entry.1586641782",
      year: "entry.240304220",
      semester: "entry.835950427",
      module_name: "entry.109665333",
      contributor: "entry.1006892922",
      notes: "entry.1628398319",
    },
  },
  report: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSehfzXu_bGC0J2BNY-Eam2NqBoiZNNEIPUsZOpzbC5LyoX68Q/formResponse",
    fields: {
      resource_id: "entry.411423968",
      url: "entry.1148419192",
      problem: "entry.2092290225",
      details: "entry.915489538",
    },
  },
} as const;

export const reportProblems = ["dead", "private", "wrong-module", "inappropriate", "other"] as const;
export type ReportProblem = (typeof reportProblems)[number];

/**
 * Problems with the catalog itself (modules and specialties), sent through the same report form:
 * `resource_id` then holds the subject ("module:acad-thl", "track:master-iv:m2", "catalog").
 */
export const catalogProblems = ["missing-module", "wrong-name", "wrong-semester", "not-taught", "outdated", "missing-track", "other"] as const;
export type CatalogProblem = (typeof catalogProblems)[number];
