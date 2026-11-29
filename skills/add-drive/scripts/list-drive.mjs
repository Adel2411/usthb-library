#!/usr/bin/env node
// Lists a public Google Drive folder as a tree, without a browser or an API key.
// Uses Drive's public embedded folder view, which works for "Anyone with the link" folders.
// Usage: node list-drive.mjs <drive-folder-url-or-id> [max-depth=3]
// Output: one line per item, indented by depth: "[folder] Name  https://drive.google.com/drive/folders/<id>"

const [input, depthArg] = process.argv.slice(2);
if (!input) {
  console.error("Usage: node list-drive.mjs <drive-folder-url-or-id> [max-depth=3]");
  process.exit(1);
}
const maxDepth = Number(depthArg ?? 3);
const MAX_ITEMS = 800;

function folderId(value) {
  const m = value.match(/\/folders\/([\w-]{10,})/) ?? value.match(/[?&]id=([\w-]{10,})/) ?? value.match(/^([\w-]{10,})$/);
  return m?.[1] ?? null;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

async function list(id) {
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { headers: { "accept-language": "en" } });
  if (!res.ok) return { title: null, items: null, status: res.status };
  const html = await res.text();
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").trim();
  const items = [];
  const entry = /<a href="(https:\/\/[^"]+)"[^>]*>[\s\S]*?flip-entry-title">([^<]*)</g;
  for (const m of html.matchAll(entry)) {
    const url = decode(m[1]).replace(/[?&]usp=drive_web$/, "");
    const sub = url.match(/\/drive\/folders\/([\w-]{10,})/)?.[1];
    items.push({ name: decode(m[2]).trim(), url, folder: sub ?? null });
  }
  return { title, items, status: res.status };
}

const rootId = folderId(input);
if (!rootId) {
  // A single file or Google Doc: print its title from the public view page.
  if (!/^https:\/\/(drive|docs)\.google\.com\//.test(input)) {
    console.error(`Not a Google Drive or Docs link: ${input}`);
    process.exit(1);
  }
  const res = await fetch(input, { headers: { "accept-language": "en" } });
  const title = decode((await res.text()).match(/<title>([^<]*)<\/title>/)?.[1] ?? "").replace(/\s+[-–]\s+Google\s(Drive|Docs|Sheets|Slides)\s*$/, "").trim();
  console.log(res.ok && title && !/^(Google Drive|Sign in)/i.test(title) ? `[file] ${title}  ${input}` : `[inaccessible] HTTP ${res.status}  ${input}  (private or deleted)`);
  process.exit(0);
}

let count = 0;
async function walk(id, depth) {
  const { title, items, status } = await list(id);
  if (depth === 0) {
    if (!items) {
      console.log(`[inaccessible] HTTP ${status}  https://drive.google.com/drive/folders/${id}  (private, deleted or not a folder)`);
      return;
    }
    console.log(`[root] ${title}  https://drive.google.com/drive/folders/${id}`);
  }
  if (!items) return;
  for (const item of items) {
    if (++count > MAX_ITEMS) {
      console.log(`${"  ".repeat(depth + 1)}… stopped after ${MAX_ITEMS} items`);
      return;
    }
    const pad = "  ".repeat(depth + 1);
    if (item.folder) {
      console.log(`${pad}[folder] ${item.name}  https://drive.google.com/drive/folders/${item.folder}`);
      if (depth + 1 < maxDepth) await walk(item.folder, depth + 1);
    } else {
      console.log(`${pad}[file] ${item.name}  ${item.url}`);
    }
  }
}

await walk(rootId, 0);
