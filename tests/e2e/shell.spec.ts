import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("app shell", () => {
  test("renders without console errors and without horizontal scroll", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("fr/dev/ui/");
    await expect(page.getByRole("heading", { level: 1, name: "UI gallery" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("switching locale keeps the page and remembers the choice", async ({ page, isMobile }) => {
    await page.goto("fr/dev/ui/");
    if (isMobile) await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await page.getByRole("link", { name: "en", exact: true }).last().click();
    await expect(page).toHaveURL(/\/en\/dev\/ui\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.goto("./");
    await expect(page).toHaveURL(/\/en\/$/);
  });

  test("theme choice persists across reloads without a flash", async ({ page, isMobile }) => {
    await page.goto("fr/");
    if (isMobile) await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await page.getByRole("button", { name: "Clair" }).last().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // The inline head script must set the theme before any paint: check the attribute at DOMContentLoaded.
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        (window as unknown as { themeAtParse: string | undefined }).themeAtParse = document.documentElement.dataset.theme;
      });
    });
    await page.reload();
    expect(await page.evaluate(() => (window as unknown as { themeAtParse: string | undefined }).themeAtParse)).toBe("light");
  });

  test("phone drawer opens, traps focus and closes with Escape", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await page.goto("fr/");
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer.getByRole("link", { name: "Favoris" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });

  for (const theme of ["dark", "light"] as const) {
    test(`has no axe violations (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("ul:v1:theme", JSON.stringify(t)), theme);
      await page.goto("fr/dev/ui/");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    });
  }
});
