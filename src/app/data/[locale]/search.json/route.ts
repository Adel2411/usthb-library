import MiniSearch from "minisearch";
import { buildSearchDocs } from "@/features/search/documents";
import { searchOptions, type SearchDoc } from "@/features/search/options";
import { isLocale, locales } from "@/i18n/config";
import { getContent } from "@/lib/content/queries";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

/** Serialized MiniSearch index per locale, loaded lazily by the client. */
export async function GET(_request: Request, { params }: RouteContext<"/data/[locale]/search.json">) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const index = new MiniSearch<SearchDoc>(searchOptions);
  index.addAll(buildSearchDocs(getContent(), locale));
  return Response.json(index);
}
