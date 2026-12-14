// Phase 1 evidence: screenshot matrix (route x viewport x theme). Output lands in .ui-tripwire/shots/
// UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/pricing" npx playwright test screenshot-matrix
import { test } from '@playwright/test';

const baseURL = process.env.UT_BASE_URL;
if (!baseURL) throw new Error('Set UT_BASE_URL to the staging app origin before running the screenshot matrix.');
const routes = (process.env.UT_ROUTES ?? '/').split(',');
const pageUrl = (route: string) => new URL(route, baseURL).toString();
const viewports = [
  { name: '320', width: 320, height: 640 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1440', width: 1440, height: 900 },
];
const schemes = ['light', 'dark'] as const;

for (const route of routes) {
  for (const vp of viewports) {
    for (const scheme of schemes) {
      test(`shot ${route} ${vp.name} ${scheme}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(pageUrl(route));
        await page.waitForLoadState('networkidle');
        const slug = route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home';
        await page.screenshot({ path: `.ui-tripwire/shots/${slug}__${vp.name}__${scheme}.png`, fullPage: true });
      });
    }
  }
}

// Sameness helper: the first viewport alone, 1440x900, is what the swap test and blur test judge.
test('first viewport (swap + blur test input)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(pageUrl(routes[0]));
  await page.screenshot({ path: '.ui-tripwire/shots/_first-viewport.png' });
});
