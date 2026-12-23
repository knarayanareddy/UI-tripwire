// tests/a11y/aria-snapshot.spec.ts: optional ARIA snapshots for landmarks and forms.
// npm i -D @playwright/test && npx playwright install chromium
// First run writes the .aria.yml files:
//   UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/login" UT_ARIA_SNAPSHOTS=1 npx playwright test tests/a11y/aria-snapshot --update-snapshots
// Review each generated file and commit it. Then run again without --update-snapshots.
// Snapshots capture roles, names, states and structure at one moment. They do not prove the tree is
// correct, complete or usable, and they are not an accessibility audit.
import { test, expect } from '@playwright/test';

const baseURL = process.env.UT_BASE_URL;
// Check the base URL inside each enabled test, not at import time, so skipped opt-in tests do not fail collection.
const requireBaseURL = () => {
  if (!baseURL) throw new Error('Set UT_BASE_URL to the staging app origin before running these checks.');
  return baseURL;
};
const routes = (process.env.UT_ROUTES ?? '/').split(',');
const pageUrl = (route: string) => new URL(route, requireBaseURL()).toString();
const slugFor = (route: string) => route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';

for (const route of routes) {
  const slug = slugFor(route);

  test(`landmark ARIA snapshot: ${route}`, async ({ page }, testInfo) => {
    test.skip(process.env.UT_ARIA_SNAPSHOTS !== '1', 'Set UT_ARIA_SNAPSHOTS=1 to write or compare ARIA snapshots.');
    await page.goto(pageUrl(route));
    await page.waitForLoadState('load');
    const landmarks = [
      ['banner', page.getByRole('banner')],
      ['navigation', page.getByRole('navigation')],
      ['main', page.getByRole('main')],
      ['contentinfo', page.getByRole('contentinfo')],
    ] as const;
    for (const [name, locator] of landmarks) {
      if ((await locator.count()) === 0) {
        testInfo.annotations.push({ type: 'ut-aria-snapshot', description: `${route} has no ${name} landmark` });
        continue;
      }
      await expect(locator.first()).toMatchAriaSnapshot({ name: `${slug}-${name}.aria.yml` });
    }
  });

  test(`form ARIA snapshot: ${route}`, async ({ page }, testInfo) => {
    test.skip(process.env.UT_ARIA_SNAPSHOTS !== '1', 'Set UT_ARIA_SNAPSHOTS=1 to write or compare ARIA snapshots.');
    await page.goto(pageUrl(route));
    await page.waitForLoadState('load');
    const forms = page.locator('form');
    const count = Math.min(await forms.count(), 3);
    if (count === 0) {
      testInfo.annotations.push({ type: 'ut-aria-snapshot', description: `${route} has no form element` });
    }
    for (let i = 0; i < count; i++) {
      const form = forms.nth(i);
      if (!(await form.isVisible())) continue;
      await expect(form).toMatchAriaSnapshot({ name: `${slug}-form-${i + 1}.aria.yml` });
    }
  });
}
