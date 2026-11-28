import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { basePath } from "@/lib/base-path";

export const dynamic = "force-static";

// Note: on a github.io sub-path, crawlers only read the domain-root robots.txt; this file matters once a custom domain is set.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [`${basePath}/fr/dev/`, `${basePath}/en/dev/`] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
