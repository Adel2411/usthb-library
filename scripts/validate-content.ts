// pnpm validate — check every content file (schemas + integrity) without building the site.
import { loadContent } from "../src/lib/content/load.ts";
import { ContentError } from "../src/lib/content/model.ts";

try {
  const fixtures = process.argv.includes("--fixtures");
  const content = loadContent({ fixtures });
  for (const [id, f] of content.byFaculty) {
    const archived = [...f.tracks.values()].filter((t) => t.status === "archived").length;
    const unconfirmed = [...f.modules.values()].filter((m) => m.confidence !== "confirmed").length;
    console.log(
      `✓ ${id}: ${f.tracks.size} tracks (${archived} archived), ${f.modules.size} modules (${unconfirmed} not confirmed), ${f.resources.length} resources${fixtures ? " [fixtures]" : ""}`,
    );
  }
} catch (error) {
  if (error instanceof ContentError) {
    console.error(error.message);
    process.exit(1);
  }
  throw error;
}
