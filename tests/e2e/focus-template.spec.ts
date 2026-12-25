import { expect, test } from "@playwright/test";
import { findUnindicated } from "../../repo-kit/templates/playwright/focus-visible";

const page_ = (css: string) => `<style>${css}</style><button id="a">One</button><a id="b" href="#x">Two</a>`;

const cases = [
  { name: "browser default ring", css: "", normal: 0, forced: 0 },
  { name: "outline removed", css: ":focus{outline:none}", normal: 2, forced: 2 },
  { name: "box-shadow only ring", css: ":focus{outline:none;box-shadow:0 0 0 3px blue}", normal: 0, forced: 2 },
  { name: "shadow ring over transparent outline", css: ":focus{outline:3px solid transparent;box-shadow:0 0 0 3px blue}", normal: 0, forced: 0 },
];

for (const c of cases) {
  for (const mode of ["none", "active"] as const) {
    test(`focus template: ${c.name} (forced colors: ${mode})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "forced-colors emulation is verified on Chromium only");
      await page.emulateMedia({ forcedColors: mode });
      await page.setContent(page_(c.css));
      const result = await findUnindicated(page);
      expect(result.checked).toBe(2);
      expect(result.missing).toHaveLength(mode === "none" ? c.normal : c.forced);
    });
  }
}

test("focus template: the handbook itself", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "verified on Chromium only");
  await page.goto("/");
  const result = await findUnindicated(page, 60);
  expect(result.checked).toBeGreaterThan(20);
  expect(result.missing).toEqual([]);
});
