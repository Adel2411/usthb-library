import { describe, expect, it } from "vitest";
import { normalizeDriveUrl } from "@/lib/drive";

const ID = "1PymXHAloQy_5D8qfVw7EpI4HWFYIDJ76";

describe("normalizeDriveUrl", () => {
  it.each([
    [`https://drive.google.com/drive/folders/${ID}`, "folder", `https://drive.google.com/drive/folders/${ID}`],
    [`https://drive.google.com/drive/folders/${ID}?usp=sharing`, "folder", `https://drive.google.com/drive/folders/${ID}`],
    [`https://drive.google.com/drive/u/1/folders/${ID}`, "folder", `https://drive.google.com/drive/folders/${ID}`],
    [`  https://drive.google.com/drive/mobile/folders/${ID}  `, "folder", `https://drive.google.com/drive/folders/${ID}`],
    [`https://drive.google.com/file/d/${ID}/view?usp=drive_link`, "file", `https://drive.google.com/file/d/${ID}/view`],
    [`https://drive.google.com/file/d/${ID}/edit`, "file", `https://drive.google.com/file/d/${ID}/view`],
    [`https://drive.google.com/open?id=${ID}`, "unknown", `https://drive.google.com/open?id=${ID}`],
    [`https://docs.google.com/document/d/${ID}/edit#heading=h.1`, "doc", `https://docs.google.com/document/d/${ID}/view`],
    [`https://docs.google.com/presentation/d/${ID}/`, "doc", `https://docs.google.com/presentation/d/${ID}/view`],
  ])("accepts %s", (input, type, canonical) => {
    const link = normalizeDriveUrl(input);
    expect(link).toMatchObject({ url: canonical, driveId: ID, driveType: type });
  });

  it("keeps the resourcekey needed by older shared folders", () => {
    const link = normalizeDriveUrl(`https://drive.google.com/drive/folders/${ID}?resourcekey=0-oAi0NXrNsQ`);
    expect(link?.url).toBe(`https://drive.google.com/drive/folders/${ID}?resourcekey=0-oAi0NXrNsQ`);
  });

  it.each([
    `http://drive.google.com/drive/folders/${ID}`,
    `https://evil.com/drive/folders/${ID}`,
    `https://drive.google.com.evil.com/drive/folders/${ID}`,
    `https://user:pass@drive.google.com/drive/folders/${ID}`,
    `https://docs.google.com/forms/d/${ID}/viewform`,
    "https://drive.google.com/drive/folders/short",
    "https://bit.ly/abc",
    "not a url",
    "",
  ])("rejects %s", (input) => {
    expect(normalizeDriveUrl(input)).toBeNull();
  });

  it("is idempotent", () => {
    const once = normalizeDriveUrl(`https://drive.google.com/file/d/${ID}/edit?usp=x`);
    expect(once && normalizeDriveUrl(once.url)).toEqual(once);
  });
});
