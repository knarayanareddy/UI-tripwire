// tests/a11y/tripwire.spec.ts: rendered checks the static scanner cannot do.
// npm i -D @playwright/test @axe-core/playwright && npx playwright install chromium
// UT_BASE_URL=https://staging.example.test UT_ROUTES="/,/pricing,/login" npx playwright test tests/a11y
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const baseURL = process.env.UT_BASE_URL;
if (!baseURL) throw new Error('Set UT_BASE_URL to the staging app origin before running these checks.');
const routes = (process.env.UT_ROUTES ?? '/').split(',');
const pageUrl = (route: string) => new URL(route, baseURL).toString();
const schemes = ['light', 'dark'] as const;
// Check both motion settings: reduced motion is a user preference, not a fixture.
const motions = ['reduce', 'no-preference'] as const;

for (const route of routes) {
  for (const scheme of schemes) {
    for (const motion of motions) {
      test.describe(`${route} [${scheme}] [motion:${motion}]`, () => {
        test.beforeEach(async ({ page }) => {
          await page.emulateMedia({ colorScheme: scheme, reducedMotion: motion });
          await page.goto(pageUrl(route));
        });

        // UT-REN1, UT-REN7, UT-A11-*: axe checks a subset of tagged criteria; this is not a conformance audit.
        // Violations fail the test. Incomplete results need human review and are attached, not ignored.
        test('axe: no violations for selected WCAG tags', async ({ page }, testInfo) => {
          const { violations, incomplete } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze();
          const unresolved = incomplete.map((item) => ({
            id: item.id,
            impact: item.impact,
            targets: item.nodes.map((n) => n.target),
          }));
          testInfo.annotations.push({
            type: 'axe-incomplete',
            description: `${unresolved.length} axe rule(s) need manual review`,
          });
          await testInfo.attach('axe-incomplete.json', {
            body: JSON.stringify(unresolved, null, 2),
            contentType: 'application/json',
          });
          const summary = violations.map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target) }));
          expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
        });

        // UT-REN2: candidate detector only. WCAG 2.5.8 has exceptions (inline links in
        // sentences, user-agent sizing, essential presentation). Report candidates for
        // review; do not fail the suite on an unchecked heuristic.
        test('reports interactive targets below 24x24 CSS px for review', async ({ page }, testInfo) => {
          const small = await page.$$eval('a[href], button, input:not([type=hidden]), select, textarea, [role=button]', (els) =>
            els
              .filter((el) => {
                if (el.hasAttribute('data-ut-target-size-exception')) return false;
                // WCAG 2.5.8 exception: links that are inline within a sentence or block of text.
                const style = getComputedStyle(el);
                const parentText = el.parentElement?.textContent?.trim().length ?? 0;
                const ownText = el.textContent?.trim().length ?? 0;
                if (el.tagName.toLowerCase() === 'a' && style.display === 'inline' && parentText > ownText) return false;
                return true;
              })
              .map((el) => ({ el, r: el.getBoundingClientRect() }))
              .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24))
              .map(({ el, r }) => `${el.tagName.toLowerCase()} ${Math.round(r.width)}x${Math.round(r.height)} ${el.textContent?.trim().slice(0, 30) ?? ''}`),
          );
          testInfo.annotations.push({
            type: 'ut-target-size-candidates',
            description: `${small.length} target(s) below 24x24 need manual review`,
          });
          await testInfo.attach('target-size-candidates.json', {
            body: JSON.stringify(small, null, 2),
            contentType: 'application/json',
          });
        });

        // UT-A11-1 / UT-REN3 / UT-REN4: Tab 25 times, focus must be visible and not hidden behind sticky UI
        test('keyboard: focus is always visible', async ({ page }) => {
          const problems: string[] = [];
          for (let i = 0; i < 25; i++) {
            await page.keyboard.press('Tab');
            const info = await page.evaluate(() => {
              const el = document.activeElement as HTMLElement | null;
              if (!el || el === document.body) return null;
              const cs = getComputedStyle(el);
              const r = el.getBoundingClientRect();
              const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
              const outlined = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
              const shadow = cs.boxShadow !== 'none';
              return {
                name: `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 24) ?? ''}`,
                visibleIndicator: outlined || shadow,
                obscured: !!top && top !== el && !el.contains(top),
              };
            });
            if (!info) continue;
            if (!info.visibleIndicator) problems.push(`no focus indicator: ${info.name}`);
            if (info.obscured) problems.push(`focus obscured: ${info.name}`);
          }
          expect(problems).toEqual([]);
        });
      });
    }
  }
}

// UT-REN5: reflow at 320px without horizontal scroll (WCAG 1.4.10)
test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const route of routes) {
    await page.goto(pageUrl(route));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
  }
});
