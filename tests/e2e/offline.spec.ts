import { expect, test } from "@playwright/test";

test.describe("PWA and offline", () => {
  test.skip(({ isMobile }) => isMobile, "service worker behavior is the same on phone; run once");

  test("manifest is linked and valid", async ({ page, request }) => {
    await page.goto("fr/");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    expect(href).toMatch(/^\/usthb-library\/manifest\.webmanifest/);
    const manifest = await (await request.get(href ?? "")).json();
    expect(manifest).toMatchObject({ start_url: "/usthb-library/", scope: "/usthb-library/", display: "standalone" });
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === "maskable")).toBe(true);
  });

  test("after one visit, the catalog works without network", async ({ page, context }) => {
    await page.goto("fr/");
    await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, null, { timeout: 15_000 });
    // Let the precache finish.
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (reg.active?.state !== "activated") await new Promise((r) => reg.active?.addEventListener("statechange", r));
    });

    await context.setOffline(true);

    // Precached page.
    await page.reload();
    await expect(page.getByRole("heading", { name: /Trouve tes cours/ })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Hors ligne" })).toBeVisible();

    // Never-visited module page → offline renderer from the cached catalog.
    await page.goto("fr/informatique/m/acad-thl/");
    await expect(page.getByRole("heading", { level: 1, name: /THL/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "EMD + corrigés" })).toBeVisible();

    // Never-visited year page.
    await page.goto("fr/informatique/licence-isil/l2/");
    await expect(page.getByRole("heading", { level: 1, name: /L2 ISIL/ })).toBeVisible();

    // Search (precached index).
    await page.keyboard.press("ControlOrMeta+k");
    await page.getByRole("dialog").getByRole("combobox").fill("sfsd");
    await expect(page.getByRole("dialog").getByRole("option").first()).toContainText("SFSD");

    await context.setOffline(false);
  });
});
