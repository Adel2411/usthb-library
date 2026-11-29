#!/usr/bin/env node
// Lists a public Google Drive folder as a tree, without a browser or an API key.
// Uses Drive's public embedded folder view, which works for "Anyone with the link" folders.
// Usage: node list-drive.mjs <drive-folder-url-or-id> [max-depth=3]
// Output: one line per item, indented by depth: "[folder] Name  https://drive.google.com/drive/folders/<id>"

import { decode, folderIdOf, listFolder } from "./drive.mjs";

const [input, depthArg] = process.argv.slice(2);
if (!input) {
  console.error("Usage: node list-drive.mjs <drive-folder-url-or-id> [max-depth=3]");
  process.exit(1);
}
const maxDepth = Number(depthArg ?? 3);
const MAX_ITEMS = 800;


const rootId = folderIdOf(input);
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
  const { title, items, status } = await listFolder(id);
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
