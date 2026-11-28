import { expect, test } from "@playwright/test";

test("home loads under the base path with its assets", async ({ page }) => {
  const failed: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`);
  });

  await page.goto("./");

  await expect(page).toHaveTitle("USTHB Library");
  await expect(page.getByRole("img", { name: "USTHB Library" })).toBeVisible();
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /^\/usthb-library\//);
  expect(failed).toEqual([]);
});
