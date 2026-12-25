/**
 * Copy this file and focus-visible.ts into tests/a11y/ and set baseURL in playwright.config.
 * FOCUS_ROUTES="/,/settings" npx playwright test tests/a11y/focus-visible.spec.ts
 *
 * Static and element-level only; see the limits in focus-visible.ts. Not a WCAG conformance audit.
 */
import { expect, test } from "@playwright/test";
import { findUnindicated } from "./focus-visible";

const routes = (process.env.FOCUS_ROUTES ?? "/").split(",");

for (const route of routes) {
  for (const forcedColors of ["none", "active"] as const) {
    test(`keyboard focus is visible on ${route} (forced colors: ${forcedColors})`, async ({ page }) => {
      await page.emulateMedia({ forcedColors });
      await page.goto(route);
      const { checked, missing } = await findUnindicated(page);
      expect(checked, "nothing was focusable; check the route").toBeGreaterThan(0);
      expect(missing).toEqual([]);
    });
  }
}
