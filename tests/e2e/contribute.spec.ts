import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("resource menu offers report and copy link", async ({ page }) => {
  await page.goto("fr/informatique/m/acad-thl/");
  await page.getByRole("button", { name: "Plus d'actions — Séries de TD" }).click();
  // Forms are not configured yet (track B2): report falls back to the Contribute page.
  await expect(page.getByRole("menuitem", { name: "Signaler un problème" })).toHaveAttribute("href", /\/fr\/contribute\/#report$/);
  await expect(page.getByRole("menuitem", { name: "Copier le lien" })).toBeVisible();
});

test("contribute and about pages explain the process", async ({ page }) => {
  await page.goto("fr/contribute/");
  await expect(page.getByRole("heading", { level: 1, name: "Contribuer" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Signaler un lien" })).toBeVisible();
  await page.goto("en/about/");
  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Faculty website" })).toHaveAttribute("href", "https://finfo.usthb.dz/");
});

for (const path of ["fr/contribute/", "fr/about/"]) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
