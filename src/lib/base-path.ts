/**
 * Base path the site is served from ("" locally or on a custom domain,
 * "/usthb-library" on GitHub Pages). Inlined at build time.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefix a root-relative URL with the base path.
 * Use for raw URLs that Next.js does not rewrite: fetch(), <img> of public
 * files, service worker registration, manifest entries.
 */
export function withBase(path: `/${string}`): string {
  return `${basePath}${path}`;
}
