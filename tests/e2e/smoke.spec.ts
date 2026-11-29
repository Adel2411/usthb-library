import { expect, test } from "@playwright/test";

test("root redirects to a locale and assets load under the base path", async ({ page }) => {
  const failed: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`);
  });

  await page.goto("./");
  await expect(page).toHaveURL(/\/usthb-library\/(fr|en)\/$/);
  await expect(page).toHaveTitle(/^USTHB Library/);
  await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute("href", /^\/usthb-library\//);
  expect(failed).toEqual([]);
});

test("unknown URLs get the bilingual 404 page", async ({ page }) => {
  const res = await page.goto("does/not/exist/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Retour à l'accueil" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
