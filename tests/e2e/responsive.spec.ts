import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Mobile first, every screen (docs/15-ux-research.md D7). Runs once (desktop project) with explicit viewports.
const widths = [320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920, 2560];
const pages = [
  "en/",
  "en/browse/",
  "en/informatique/licence-acad/",
  "en/informatique/licence-acad/l2/",
  "en/informatique/m/acad-thl/",
  "en/favorites/",
  "en/settings/",
  "en/contribute/",
  "en/about/",
];

test.describe("responsive", () => {
  test.skip(({ isMobile }) => isMobile, "viewports are set explicitly");

  for (const width of widths) {
    test(`no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of pages) {
        await page.goto(path);
        const overflow = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const offenders = [...document.querySelectorAll("body *")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return r.width > 0 && style.visibility !== "hidden" && (r.right > vw + 1 || r.left < -1) && !el.closest("[data-scroll-x]");
            })
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`);
          return { scroll: document.documentElement.scrollWidth - vw, offenders };
        });
        expect(overflow, `${path} at ${width}px`).toEqual({ scroll: 0, offenders: [] });
      }
    });
  }

  for (const width of [320, 768, 1440]) {
    for (const theme of ["dark", "light"] as const) {
      test(`axe clean at ${width}px (${theme})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((t) => localStorage.setItem("ul:v1:theme", JSON.stringify(t)), theme);
        for (const path of pages) {
          await page.goto(path);
          const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
          expect(results.violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 2).join(", ")}`)).toEqual([]);
        }
      });
    }
  }
});
