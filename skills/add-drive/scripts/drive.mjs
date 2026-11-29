// Shared Google Drive helpers: read public folders through Drive's embedded folder view
// (works for "Anyone with the link" folders, no browser or API key).

export const DRIVE_LINK = /^https:\/\/(drive\.google\.com\/(drive\/(u\/\d+\/)?folders\/|file\/d\/|open\?id=)|docs\.google\.com\/(document|presentation|spreadsheets|drawings)\/d\/)([\w-]{10,})/;

/** Drive ID of any Drive/Docs link (folder, file or doc), or null. */
export const driveIdOf = (url) => String(url).match(DRIVE_LINK)?.[5] ?? String(url).match(/[?&]id=([\w-]{10,})/)?.[1] ?? null;

/** Folder ID from a folder link or a bare ID. */
export function folderIdOf(value) {
  const m = value.match(/\/folders\/([\w-]{10,})/) ?? value.match(/[?&]id=([\w-]{10,})/) ?? value.match(/^([\w-]{10,})$/);
  return m?.[1] ?? null;
}

export const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const cache = new Map();

/** One folder level: { title, items: [{ name, url, id, folder }] }, items null when inaccessible. */
export function listFolder(id) {
  if (!cache.has(id)) {
    cache.set(
      id,
      (async () => {
        const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { headers: { "accept-language": "en" } });
        if (!res.ok) return { title: null, items: null, status: res.status };
        const html = await res.text();
        const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").trim();
        const items = [];
        for (const m of html.matchAll(/<a href="(https:\/\/[^"]+)"[^>]*>[\s\S]*?flip-entry-title">([^<]*)</g)) {
          const url = decode(m[1]).replace(/[?&]usp=drive_web$/, "");
          const folder = url.match(/\/drive\/folders\/([\w-]{10,})/)?.[1] ?? null;
          items.push({ name: decode(m[2]).trim(), url, id: folder ?? driveIdOf(url), folder });
        }
        return { title, items, status: res.status };
      })(),
    );
  }
  return cache.get(id);
}

/** Normalized file name, so copies match: no accents, case, "(1)", "Copie de", "Copy of". */
export const normalizeName = (name) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/^(copie de|copy of)\s+/, "")
    .replace(/\s*\(\d+\)(?=\.\w+$|$)/, "")
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();

/**
 * Everything under a Drive link, for duplicate checks: folder IDs, file IDs and normalized file names.
 * A file or Doc link counts as one file. Stops at `maxDepth` levels or `maxFiles` files.
 */
export async function fingerprint(url, { maxDepth = 3, maxFiles = 400 } = {}) {
  const root = folderIdOf(url);
  const fp = { folders: new Set(), fileIds: new Set(), names: new Set(), accessible: true };
  if (!root) {
    const id = driveIdOf(url);
    if (id) fp.fileIds.add(id);
    return fp;
  }
  fp.folders.add(root);
  let level = [root];
  // Breadth first, one Drive level at a time, folders of a level fetched in parallel.
  for (let depth = 0; level.length && depth < maxDepth && fp.fileIds.size < maxFiles; depth++) {
    const listings = await Promise.all(level.map((id) => listFolder(id)));
    const next = [];
    listings.forEach(({ items }, i) => {
      if (!items) {
        if (level[i] === root) fp.accessible = false;
        return;
      }
      for (const item of items) {
        if (item.folder) {
          if (!fp.folders.has(item.folder)) {
            fp.folders.add(item.folder);
            next.push(item.folder);
          }
        } else {
          if (item.id) fp.fileIds.add(item.id);
          fp.names.add(normalizeName(item.name));
        }
      }
    });
    level = next.slice(0, 60);
  }
  return fp;
}

/** Share of `a`'s files that also appear in `b` (by file ID or normalized name), from 0 to 1. */
export function coveredBy(a, b) {
  const total = Math.max(a.fileIds.size, a.names.size);
  if (!total) return 0;
  let byId = 0;
  for (const id of a.fileIds) if (b.fileIds.has(id)) byId++;
  let byName = 0;
  for (const n of a.names) if (b.names.has(n)) byName++;
  return Math.max(byId / Math.max(a.fileIds.size, 1), byName / Math.max(a.names.size, 1));
}

export const fileCount = (fp) => Math.max(fp.fileIds.size, fp.names.size);
