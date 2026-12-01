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

  test("settings switch language and theme, and both are remembered", async ({ page }) => {
    await page.goto("en/settings/");
    await page.getByRole("radio", { name: "Français" }).click(); // navigates to the French page
    await expect(page).toHaveURL(/\/fr\/settings\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await page.getByRole("radio", { name: "Clair" }).check();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // The inline head script must set the theme before any paint: check the attribute at DOMContentLoaded.
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => {
        (window as unknown as { themeAtParse: string | undefined }).themeAtParse = document.documentElement.dataset.theme;
      });
    });
    await page.goto("./");
    await expect(page).toHaveURL(/\/fr\/$/);
    expect(await page.evaluate(() => (window as unknown as { themeAtParse: string | undefined }).themeAtParse)).toBe("light");
  });

  test("phone tab bar reaches every top-level page", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await page.goto("fr/");
    const tabs = page.getByRole("navigation", { name: "Navigation principale" });
    for (const [name, path] of [["Parcourir", "/fr/browse/"], ["Enregistrés", "/fr/favorites/"], ["Partager", "/fr/contribute/"], ["Accueil", "/fr/"]] as const) {
      await tabs.getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(tabs.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    }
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
