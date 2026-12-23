// tests/a11y/resilience.spec.ts: optional rendered checks for content stress, print, RTL and failure states.
// npm i -D @playwright/test && npx playwright install chromium
// Each test skips unless its env switch is set:
//   UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/pricing" UT_RTL=1 npx playwright test tests/a11y/resilience
//   UT_LONG_TEXT=1     injects a long unbroken token and accented pseudo-text into leaf nodes
//   UT_PRINT=1         emulates print media and checks visible content and width
//   UT_OFFLINE=1       reloads with failed API requests (UT_OFFLINE_MODE=500|abort, UT_API_GLOB="**/api/**")
// Limits: this is DOM injection and browser emulation on the routes you list, not translation review,
// not a paper/PDF check, and not a real outage or service-worker test. Review the result yourself.
import { test, expect } from '@playwright/test';

const baseURL = process.env.UT_BASE_URL;
// Check the base URL inside each enabled test, not at import time, so skipped opt-in tests do not fail collection.
const requireBaseURL = () => {
  if (!baseURL) throw new Error('Set UT_BASE_URL to the staging app origin before running these checks.');
  return baseURL;
};
const routes = (process.env.UT_ROUTES ?? '/').split(',');
const pageUrl = (route: string) => new URL(route, requireBaseURL()).toString();
const flag = (name: string) => process.env[name] === '1';
const viewports = [
  { name: 'narrow', width: 320, height: 640 },
  { name: 'desktop', width: 1440, height: 900 },
];
const LONG_TOKEN = 'Supercalifragilisticexpialidocious'.repeat(3);

const horizontalOverflow = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('RTL direction: no horizontal scroll on listed routes', async ({ page }) => {
  test.skip(!flag('UT_RTL'), 'Set UT_RTL=1 to run the RTL direction check.');
  for (const route of routes) {
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(pageUrl(route));
      // Direction only. This does not translate text or test Arabic/Hebrew shaping.
      await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
      });
      const overflow = await horizontalOverflow(page);
      expect(overflow, `${route} at ${vp.width}px in RTL overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('long strings and pseudo-text: no horizontal scroll on listed routes', async ({ page }) => {
  test.skip(!flag('UT_LONG_TEXT'), 'Set UT_LONG_TEXT=1 to run the long-string injection check.');
  for (const route of routes) {
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(pageUrl(route));
      // Stress the layout with leaf text. This is not a real locale or CMS content test.
      await page.evaluate((token) => {
        const root = document.querySelector('main') ?? document.body;
        const leaves = Array.from(root.querySelectorAll('h1, h2, h3, h4, p, li, button, a, label, th, td'));
        let changed = 0;
        for (const el of leaves) {
          if (changed >= 30) break;
          if (el.children.length > 0 || !el.textContent?.trim()) continue;
          el.textContent = `${el.textContent.trim()} ${token} [Ẽẋṫṟå åççëñṫëḋ ṫëẋṫ]`;
          changed += 1;
        }
      }, LONG_TOKEN);
      const overflow = await horizontalOverflow(page);
      expect(overflow, `${route} at ${vp.width}px with injected long text overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('print media: content stays visible and within width', async ({ page }) => {
  test.skip(!flag('UT_PRINT'), 'Set UT_PRINT=1 to run the print media emulation check.');
  for (const route of routes) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
    await page.goto(pageUrl(route));
    // Browser print emulation only. It does not check paper size, page breaks or PDF output.
    const report = await page.evaluate(() => {
      const main = document.querySelector('main');
      const rect = main?.getBoundingClientRect();
      return {
        textLength: (document.body.innerText ?? '').trim().length,
        mainVisible: !!rect && rect.width > 0 && rect.height > 0,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(report.textLength, `${route} print view is blank`).toBeGreaterThan(0);
    expect(report.mainVisible, `${route} has no visible main element in print media`).toBe(true);
    expect(report.overflow, `${route} print view overflows by ${report.overflow}px`).toBeLessThanOrEqual(0);
  }
});

test('offline or error responses: page is not blank after API failure', async ({ page }, testInfo) => {
  test.skip(!flag('UT_OFFLINE'), 'Set UT_OFFLINE=1 to run the offline/500 route mock check.');
  const mode = process.env.UT_OFFLINE_MODE ?? '500';
  const apiGlob = process.env.UT_API_GLOB ?? '**/api/**';
  for (const route of routes) {
    await page.goto(pageUrl(route));
    let matched = 0;
    await page.route(apiGlob, async (requestRoute) => {
      matched += 1;
      if (mode === 'abort') {
        await requestRoute.abort('failed');
      } else {
        await requestRoute.fulfill({
          status: Number(mode) || 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'UI Tripwire simulated failure' }),
        });
      }
    });
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(500);
    await testInfo.attach(`offline-${route.replace(/[^a-z0-9]+/gi, '_') || 'home'}.json`, {
      body: JSON.stringify({ route, mode, apiGlob, matched }, null, 2),
      contentType: 'application/json',
    });
    if (matched === 0) {
      test.skip(true, `No request matched UT_API_GLOB=${apiGlob} for ${route}. Set UT_API_GLOB to the app API path.`);
    }
    const report = await page.evaluate(() => ({
      textLength: (document.body.innerText ?? '').trim().length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    // This only checks that the page still shows content and does not overflow.
    // Review the error message and recovery path by hand.
    expect(report.textLength, `${route} is blank after ${mode} on ${apiGlob}`).toBeGreaterThan(0);
    expect(report.overflow, `${route} overflows after ${mode} on ${apiGlob}`).toBeLessThanOrEqual(0);
  }
});
