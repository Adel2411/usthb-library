// Bundle src/sw.ts and inject the precache manifest over the final out/ folder. Runs after `next build`.
import { injectManifest } from "@serwist/build";
import { build } from "esbuild";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const tmp = join(mkdtempSync(join(tmpdir(), "ul-sw-")), "sw.js");

await build({
  entryPoints: ["src/sw.ts"],
  outfile: tmp,
  bundle: true,
  format: "iife",
  target: "es2022",
  minify: true,
  define: { BASE_PATH: JSON.stringify(base), "process.env.NODE_ENV": '"production"' },
});

// Precache only what offline browsing needs: the app shell pages below and the JS/CSS they reference.
// Other route chunks and RSC payloads (*.txt) are cached at runtime as the student browses.
const shellPages = ["index.html", "fr/index.html", "en/index.html", "fr/offline/index.html", "en/offline/index.html", "fr/favorites/index.html", "en/favorites/index.html"];
const referenced = new Set<string>();
for (const page of shellPages) {
  const html = readFileSync(join("out", page), "utf8");
  for (const match of html.matchAll(/["'(]\/?(?:[^"'()]*?\/)?(_next\/static\/[^"'()?#\s]+\.(?:js|css))/g)) referenced.add(match[1] ?? "");
}
referenced.delete("");

const { count, size, warnings } = await injectManifest({
  swSrc: tmp,
  swDest: "out/sw.js",
  globDirectory: "out",
  globPatterns: [
    ...shellPages,
    ...referenced,
    "_next/static/media/*.woff2",
    "data/catalog.json",
    "data/*/search.json",
    "icons/*.png",
    "brand/logo-*.svg",
    "manifest.webmanifest",
    "icon.svg",
    "favicon.ico",
  ],
  modifyURLPrefix: { "": `${base}/` },
  // Hashed Next.js assets never change: skip the revision query.
  dontCacheBustURLsMatching: /\/_next\/static\//,
  maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
});

for (const w of warnings) console.warn(`⚠ ${w}`);
console.log(`✓ out/sw.js — precaching ${count} files (${(size / 1024).toFixed(0)} KiB)`);
