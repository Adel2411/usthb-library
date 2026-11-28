import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("hero search finds a module by code and opens it with Enter", async ({ page }) => {
  await page.goto("fr/");
  const input = page.getByRole("combobox").first();
  await input.fill("thl");
  await expect(page.getByRole("option").first()).toContainText("Théorie des langages");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/fr\/informatique\/m\/acad-thl\/$/);
});

test("hero search shows an empty state", async ({ page }) => {
  await page.goto("en/");
  await page.getByRole("combobox").first().fill("zzzqqqxxx");
  await expect(page.getByText("No results for “zzzqqqxxx”")).toBeVisible();
});

test("⌘K palette opens anywhere, searches and navigates", async ({ page, isMobile }) => {
  await page.goto("fr/informatique/licence-acad/");
  if (isMobile) await page.getByRole("button", { name: "Ouvrir la recherche" }).click();
  else await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("option", { name: /Mes favoris/ })).toBeVisible(); // shortcuts on empty query
  await dialog.getByRole("combobox").fill("sys exp 1");
  await expect(dialog.getByRole("option").first()).toContainText("SYS.EXP1");
  await dialog.getByRole("combobox").press("Enter");
  await expect(page).toHaveURL(/\/m\/acad-se1\/$/);
  await expect(dialog).toBeHidden();
});

test("palette has no axe violations", async ({ page, isMobile }) => {
  await page.goto("fr/");
  if (isMobile) await page.getByRole("button", { name: "Ouvrir la recherche" }).click();
  else await page.keyboard.press("/");
  await page.getByRole("dialog").getByRole("combobox").fill("algo");
  await expect(page.getByRole("dialog").getByRole("option").first()).toBeVisible();
  // Let the open transition finish: axe measures contrast on the current (fading) pixels.
  await page.getByRole("dialog").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  const results = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
});
