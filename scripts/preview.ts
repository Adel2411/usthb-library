// Serve out/ the way GitHub Pages does: under a base path, folder index.html, 404.html fallback.
// Usage: pnpm preview   (env: PORT=4173, NEXT_PUBLIC_BASE_PATH=/usthb-library)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve("out");
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/usthb-library";
const port = Number(process.env.PORT ?? 4173);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

async function resolveFile(pathname: string): Promise<string | null> {
  const file = join(root, normalize(decodeURIComponent(pathname)));
  if (!file.startsWith(root)) return null;
  try {
    const info = await stat(file);
    return info.isDirectory() ? join(file, "index.html") : file;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (base && pathname === "/") {
    res.writeHead(302, { location: `${base}/` }).end();
    return;
  }
  if (base && !pathname.startsWith(`${base}/`) && pathname !== base) {
    res.writeHead(404).end("Not found");
    return;
  }
  const file = await resolveFile(pathname.slice(base.length) || "/");
  try {
    const body = await readFile(file ?? "");
    const type = types[extname(file ?? "")] ?? "application/octet-stream";
    // GitHub Pages gzips text responses; do the same so Lighthouse runs against preview match production.
    if (/text|json|javascript|svg|manifest/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
      res.writeHead(200, { "content-type": type, "content-encoding": "gzip", vary: "Accept-Encoding" }).end(gzipSync(body));
      return;
    }
    res.writeHead(200, { "content-type": type }).end(body);
  } catch {
    const notFound = await readFile(join(root, "404.html")).catch(() => "Not found");
    res.writeHead(404, { "content-type": types[".html"] }).end(notFound);
  }
}).listen(port, () => console.log(`Serving out/ at http://localhost:${port}${base}/`));
