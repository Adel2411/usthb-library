import { expect, test } from "@playwright/test";

test("pick my track once in settings, then home opens on my modules", async ({ page }) => {
  await page.goto("fr/settings/");
  await page.getByLabel("Spécialité").selectOption("licence-acad");
  await page.getByLabel("Année").selectOption("l2");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.goto("fr/");
  await expect(page.getByRole("heading", { name: "Tes modules" })).toBeVisible();
  await expect(page.getByText(/^L2 ACAD · Semestre/)).toBeVisible();
  await page.getByRole("button", { name: "S4" }).click();
  await expect(page.getByRole("link", { name: /THL/ }).first()).toBeVisible();
});

test("set my track from a year page", async ({ page }) => {
  await page.goto("fr/informatique/licence-isil/l3/");
  await page.getByRole("button", { name: "Définir comme mon parcours" }).click();
  await expect(page.getByRole("button", { name: "C'est mon parcours" })).toBeVisible();
  await page.goto("fr/");
  await expect(page.getByRole("heading", { name: "Tes modules" })).toBeVisible();
  await expect(page.getByText(/^L3 ISIL · Semestre/)).toBeVisible();
});

test("favorites persist and show on the favorites page", async ({ page }) => {
  await page.goto("fr/informatique/m/acad-thl/");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await page.getByRole("button", { name: "Ajouter aux favoris: Séries de TD" }).click();
  await page.goto("fr/favorites/");
  await expect(page.getByRole("link", { name: /THL/ }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Séries de TD" })).toBeVisible();
  await page.getByRole("button", { name: "Retirer des favoris: Séries de TD" }).click();
  await expect(page.getByRole("heading", { name: "Séries de TD" })).toBeHidden();
});

test("opened resources appear under recently opened", async ({ page, context }) => {
  await page.goto("fr/informatique/m/acad-thl/");
  const popup = context.waitForEvent("page");
  await page.getByRole("link", { name: /^Ouvrir: Séries de TD/ }).click();
  await (await popup).close();
  await page.goto("fr/");
  const recents = page.getByRole("region", { name: "Récemment ouverts" });
  await expect(recents.getByRole("heading", { name: "Séries de TD" })).toBeVisible();
});

test("no console errors or hydration warnings with saved state", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.addInitScript(() => {
    localStorage.setItem("ul:v1:myTrack", JSON.stringify({ faculty: "informatique", track: "licence-acad", year: "l2" }));
    localStorage.setItem("ul:v1:favorites", JSON.stringify({ modules: ["acad-thl", "ghost-module"], resources: ["res_missing0"] }));
  });
  await page.goto("fr/");
  await expect(page.getByRole("heading", { name: "Tes modules" })).toBeVisible();
  await expect(page.getByText(/^L2 ACAD · Semestre/)).toBeVisible();
  await page.goto("fr/favorites/");
  await expect(page.getByRole("link", { name: /THL/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
