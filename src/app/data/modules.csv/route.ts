import { buildModulesCsv } from "@/lib/content/catalog";
import { getContent } from "@/lib/content/queries";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildModulesCsv(getContent()), {
    headers: { "content-type": "text/csv; charset=utf-8" },
  });
}
