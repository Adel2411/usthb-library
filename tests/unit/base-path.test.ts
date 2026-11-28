import { afterEach, describe, expect, it, vi } from "vitest";

async function load(basePath?: string) {
  vi.resetModules();
  if (basePath === undefined) vi.stubEnv("NEXT_PUBLIC_BASE_PATH", undefined);
  else vi.stubEnv("NEXT_PUBLIC_BASE_PATH", basePath);
  return import("@/lib/base-path");
}

describe("withBase", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("returns the path unchanged without a base path", async () => {
    const { withBase } = await load();
    expect(withBase("/data/catalog.json")).toBe("/data/catalog.json");
  });

  it("prefixes the GitHub Pages base path", async () => {
    const { withBase } = await load("/usthb-library");
    expect(withBase("/sw.js")).toBe("/usthb-library/sw.js");
    expect(withBase("/")).toBe("/usthb-library/");
  });
});
