// Google Drive URL parsing and normalization. Spec: docs/04-data-model.md §5.
// Shared by the sync script and the UI. Only Drive/Docs URLs are ever accepted.

export type DriveType = "folder" | "file" | "doc" | "unknown";
export type DriveLink = { url: string; driveId: string; driveType: DriveType; resourceKey?: string };

const ID = /^[A-Za-z0-9_-]{10,}$/;
const DOC_KINDS = new Set(["document", "presentation", "spreadsheets", "drawings"]);

function toUrl(input: string): URL | null {
  try {
    return new URL(input.trim());
  } catch {
    return null;
  }
}

/** Returns the canonical form of a Google Drive/Docs link, or null if it is not one. */
export function normalizeDriveUrl(input: string): DriveLink | null {
  const url = toUrl(input);
  if (!url || url.protocol !== "https:" || url.username || url.password) return null;

  const resourceKey = url.searchParams.get("resourcekey") ?? undefined;
  const segments = url.pathname.split("/").filter(Boolean);

  if (url.hostname === "drive.google.com") {
    // /drive/folders/<id>, /drive/u/<n>/folders/<id>, /drive/mobile/folders/<id>
    const folderAt = segments.indexOf("folders");
    if (segments[0] === "drive" && folderAt > 0) {
      return build("folder", segments[folderAt + 1], resourceKey);
    }
    // /file/d/<id>/view|edit|preview
    if (segments[0] === "file" && segments[1] === "d") {
      return build("file", segments[2], resourceKey);
    }
    // /open?id=<id>
    if (segments[0] === "open") {
      return build("unknown", url.searchParams.get("id") ?? undefined, resourceKey);
    }
    return null;
  }

  if (url.hostname === "docs.google.com") {
    // /document|presentation|spreadsheets/d/<id>/... (also /u/<n>/ prefixes are not used by Docs)
    const [kind, d, id] = segments;
    if (kind && DOC_KINDS.has(kind) && d === "d") return build("doc", id, resourceKey, kind);
    return null;
  }

  return null;
}

function build(type: DriveType, id: string | undefined, resourceKey?: string, docKind?: string): DriveLink | null {
  if (!id || !ID.test(id)) return null;
  const key = resourceKey ? `?resourcekey=${encodeURIComponent(resourceKey)}` : "";
  const url =
    type === "folder"
      ? `https://drive.google.com/drive/folders/${id}${key}`
      : type === "file"
        ? `https://drive.google.com/file/d/${id}/view${key}`
        : type === "doc"
          ? `https://docs.google.com/${docKind}/d/${id}/view${key}`
          : `https://drive.google.com/open?id=${id}${resourceKey ? `&resourcekey=${encodeURIComponent(resourceKey)}` : ""}`;
  return { url, driveId: id, driveType: type, ...(resourceKey ? { resourceKey } : {}) };
}
