// tests/a11y/visual-regression.spec.ts: optional baseline screenshots for stable pages only.
// npm i -D @playwright/test && npx playwright install chromium
// This file skips unless UT_VISUAL=1 is set.
//
// 1. Write baselines (run this in the same OS, browser and font stack as CI):
//    UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/pricing" UT_VISUAL=1 \
//      npx playwright test tests/a11y/visual-regression --update-snapshots
// 2. Review every generated PNG diff in your code review and commit only intended changes.
// 3. Compare later runs without writing baselines:
//    UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/pricing" UT_VISUAL=1 \
//      npx playwright test tests/a11y/visual-regression
//
// Baseline path: by default Playwright stores baselines next to this test file in a
// `visual-regression.spec.ts-snapshots/` folder. The exact path follows snapshotPathTemplate in your
// Playwright config, and usually includes project/browser and platform. Do not copy baselines between
// operating systems or browser versions. On failure, Playwright writes expected, actual and diff PNGs
// under test-results/; review those files and the report before you update a baseline.
//
// Flake limits: font rasterization, antialiasing, browser updates, OS differences, scrollbars, date/time
// text, ads, animations, caret, lazy images and dynamic data can change a screenshot without a real UI
// defect. Use stable pages and states, mask or remove dynamic regions, and keep thresholds small.
// UT_MAX_DIFF_PIXEL_RATIO (default 0.01) and UT_PIXEL_THRESHOLD (default 0.2) trade sensitivity for
// flake tolerance; a threshold can hide small but real regressions. A screenshot pass is not a WCAG,
// usability or accessibility audit, and this example does not use any hosted visual service.
import { createHash } from 'node:crypto';
import { test, expect } from '@playwright/test';

const baseURL = process.env.UT_BASE_URL;
// Check the base URL inside each enabled test, not at import time, so skipped opt-in tests do not fail collection.
const requireBaseURL = () => {
  if (!baseURL) throw new Error('Set UT_BASE_URL to the staging app origin before running these checks.');
  return baseURL;
};
const routes = (process.env.UT_ROUTES ?? '/').split(',');
const pageUrl = (route: string) => new URL(route, requireBaseURL()).toString();
const numberFromEnv = (name: string, fallback: number) => {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a non-negative number.`);
  return value;
};
const maxDiffPixelRatio = numberFromEnv('UT_MAX_DIFF_PIXEL_RATIO', 0.01);
const pixelThreshold = numberFromEnv('UT_PIXEL_THRESHOLD', 0.2);
const viewports = [
  { name: 'narrow', width: 320, height: 640 },
  { name: 'desktop', width: 1440, height: 900 },
];
// Add a route hash so routes like /user/profile and /user-profile do not share one baseline.
const slugFor = (route: string) => {
  const readable = route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';
  const hash = createHash('sha256').update(route).digest('hex').slice(0, 8);
  return `${readable}_${hash}`;
};

for (const route of routes) {
  for (const vp of viewports) {
    test(`visual baseline: ${route} at ${vp.name}`, async ({ page }) => {
      test.skip(process.env.UT_VISUAL !== '1', 'Set UT_VISUAL=1 to write or compare visual baselines.');
      await page.setViewportSize({ width: vp.width, height: vp.height });
      // Light theme and reduced motion by default. Add a dark scheme only for apps with a supported dark theme.
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
      await page.goto(pageUrl(route));
      await page.waitForLoadState('load');
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      // If the page has dynamic regions (time, user name, ads), mask them:
      // await expect(page).toHaveScreenshot(..., { mask: [page.locator('[data-dynamic]')] })
      await expect(page).toHaveScreenshot(`${slugFor(route)}__${vp.name}.png`, {
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        maxDiffPixelRatio,
        threshold: pixelThreshold,
      });
    });
  }
}
