import type { NextConfig } from "next";

/**
 * USTHB Library is a fully static site (no server, no database).
 * `next build` emits plain HTML/CSS/JS into `out/`, deployable to GitHub Pages.
 *
 * NEXT_PUBLIC_BASE_PATH:
 *   - "/usthb-library" when served from https://<user>.github.io/usthb-library
 *   - "" (empty) when served from a custom domain or locally
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // GitHub Pages serves /foo/index.html for /foo/, so emit folders, not foo.html.
  trailingSlash: true,
  // The default image optimizer needs a server; static export ships images as-is.
  images: { unoptimized: true },
  reactCompiler: true,
  // One bilingual 404 for every unmatched URL (we have multiple root layouts). Emitted as out/404.html.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
