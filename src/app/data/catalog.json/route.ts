import { buildCatalog } from "@/lib/content/catalog";
import { getContent } from "@/lib/content/queries";

export const dynamic = "force-static";

export function GET() {
  return Response.json(buildCatalog(getContent()));
}
