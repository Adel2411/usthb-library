import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("resource menu offers report and copy link", async ({ page }) => {
  await page.goto("fr/informatique/m/acad-thl/");
  await page.getByRole("button", { name: "Plus d'actions: Séries de TD" }).click();
  await expect(page.getByRole("menuitem", { name: "Signaler un problème" })).toHaveAttribute("href", /\/fr\/report\/\?id=res_[a-z0-9]{10}&url=/);
  await expect(page.getByRole("menuitem", { name: "Copier le lien" })).toBeVisible();
});

test("module page opens the contribution form with the module picked", async ({ page }) => {
  await page.goto("en/informatique/m/acad-thl/");
  await page.getByRole("link", { name: "Add a resource" }).first().click();
  await expect(page).toHaveURL(/\/en\/contribute\/\?module=acad-thl$/);
  await expect(page.getByLabel("Module", { exact: true })).toHaveValue("acad-thl");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Paste a Google Drive or Google Docs link.")).toBeVisible();
  await expect(page.getByLabel("Google Drive link")).toBeFocused();
});

test("report page without a resource reports the catalog in general", async ({ page }) => {
  await page.goto("en/report/");
  await expect(page.getByRole("heading", { name: "Report wrong or missing information" })).toBeVisible();
  await expect(page.getByText("The catalog in general")).toBeVisible();
  await expect(page.getByText("A specialty is missing")).toBeVisible();
});

test("module pages lead to the catalog report form with the module as subject", async ({ page }) => {
  await page.goto("en/informatique/m/acad-thl/");
  await page.getByRole("link", { name: "Wrong or outdated? Report it" }).click();
  await expect(page).toHaveURL(/\/en\/report\/\?module=acad-thl$/);
  await expect(page.getByText("THL · Formal Language Theory")).toBeVisible();
  await page.getByRole("button", { name: "Send report" }).click();
  await expect(page.getByText("Tell us what is correct.")).toBeVisible();
});

test("contribute and about pages explain the process", async ({ page }) => {
  await page.goto("fr/contribute/");
  await expect(page.getByRole("heading", { level: 1, name: "Contribuer" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Signaler un lien" })).toBeVisible();
  await page.goto("en/about/");
  await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Faculty website" })).toHaveAttribute("href", "https://finfo.usthb.dz/");
});

for (const path of ["fr/contribute/", "fr/about/", "en/report/?track=ing-soft&year=ing5", "en/report/?id=res_aaaaaaaaaa&url=https%3A%2F%2Fdrive.google.com%2Fdrive%2Ffolders%2F1PymXHAloQy_5D8qfVw7EpI4HWFYIDJ76"]) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
