import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// These tests need the fixture resources: build with USE_FIXTURES=1 (CI does this for e2e).

test("home → year → specialty → module → Drive in 3 clicks", async ({ page }) => {
  await page.goto("fr/");
  await page.getByRole("link", { name: "L2", exact: true }).click();
  await expect(page).toHaveURL(/\/fr\/browse\/#l2$/);
  await page.locator("#l2").getByRole("link", { name: /ACAD/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("L2 ACAD");
  await page.getByRole("button", { name: "Semestre 4" }).click();
  await page.getByRole("link", { name: /THL/ }).first().click();
  await expect(page).toHaveURL(/\/fr\/informatique\/m\/acad-thl\/$/);

  const open = page.getByRole("link", { name: /^Ouvrir: EMD \+ corrigés/ });
  await expect(open).toHaveAttribute("href", /^https:\/\/drive\.google\.com\/drive\/folders\//);
  await expect(open).toHaveAttribute("target", "_blank");
  await expect(open).toHaveAttribute("rel", "noopener noreferrer");
});

test("module filters narrow the list and can be cleared", async ({ page }) => {
  await page.goto("fr/informatique/m/acad-thl/");
  const rows = page.getByRole("region", { name: "Filtrer les ressources" }).locator("article");
  await expect(rows).toHaveCount(3);
  await page.getByRole("button", { name: /^Examens/ }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole("combobox").selectOption("2023-2024");
  await expect(page.getByText("Aucune ressource ne correspond à ces filtres.")).toBeVisible();
  await page.getByRole("button", { name: "Effacer les filtres" }).click();
  await expect(rows).toHaveCount(3);
});

test("shared L1 opened from ACAD offers a way back", async ({ page }) => {
  await page.goto("fr/informatique/licence-acad/");
  await page.getByRole("link", { name: /^L1/ }).click();
  await expect(page).toHaveURL(/\/licence-l1\/l1\/\?from=licence-acad$/);
  await page.getByRole("link", { name: "Retour à L2–L3 ACAD" }).click();
  await expect(page).toHaveURL(/\/licence-acad\/$/);
});

test("empty modules invite contributions", async ({ page }) => {
  await page.goto("en/informatique/m/acad-anglais1/");
  await expect(page.getByRole("heading", { name: "No resources yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add a drive" }).first()).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("browsing and Drive links still work", async ({ page }) => {
    await page.goto("fr/informatique/licence-acad/l2/");
    await expect(page.getByRole("link", { name: /THL/ }).first()).toHaveAttribute("href", /\/fr\/informatique\/m\/acad-thl\/$/);
    await page.goto("fr/informatique/m/acad-thl/");
    await expect(page.getByRole("link", { name: /^Ouvrir: /, exact: false })).toHaveCount(4); // 3 resources + 1 year drive
  });
});

for (const path of ["fr/", "fr/informatique/licence-acad/l2/", "fr/informatique/m/acad-thl/", "en/informatique/ing-soft/"]) {
  test(`no axe violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
}
