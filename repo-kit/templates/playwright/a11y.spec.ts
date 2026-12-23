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
        // axe's only WCAG 2.2 AA rule (target-size) is off by default. The target-size test below
        // is a separate candidate check. Violations fail the test. Incomplete results need human
        // review and are attached, not ignored.
        test('axe: no violations for selected WCAG tags', async ({ page }, testInfo) => {
          const { violations, incomplete } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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

        // UT-REN1 in forced colors mode (WCAG 1.4.1 and 1.4.3 context).
        test('forced colors: axe reports no violations', async ({ page }) => {
          await page.emulateMedia({ forcedColors: 'active' });
          await page.goto(pageUrl(route));
          // Forced colors replaces author colors with system colors. axe color-contrast cannot judge those
          // colors, so it is disabled here. Check contrast in normal color mode instead.
          const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .disableRules(['color-contrast'])
            .analyze();
          const summary = violations.map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target) }));
          expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
        });

        // UT-A11-1 / UT-REN3 / UT-REN4: Tab through focusable controls at desktop and narrow widths.
        // Focus must be visible, on screen and not hidden behind sticky UI. A repeated element name
        // can indicate a keyboard trap. This does not replace a full keyboard-only flow walk.
        test('keyboard: focus is always visible and not obscured', async ({ page }) => {
          const problems: string[] = [];
          for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'narrow', width: 320, height: 640 }]) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
            await page.emulateMedia({ reducedMotion: 'reduce' });
            await page.goto(pageUrl(route));
            let lastFocus = '';
            let repeatCount = 0;
            for (let i = 0; i < 25; i++) {
              await page.keyboard.press('Tab');
              await page.waitForTimeout(20);
              const info = await page.evaluate(() => {
                const el = document.activeElement as HTMLElement | null;
                if (!el || el === document.body) return null;
                const cs = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                // Compute the part of the element visible inside the viewport and any scroll container.
                let left = Math.max(0, r.left);
                let right = Math.min(window.innerWidth, r.right);
                let topY = Math.max(0, r.top);
                let bottom = Math.min(window.innerHeight, r.bottom);
                for (let a = el.parentElement; a; a = a.parentElement) {
                  const s = getComputedStyle(a);
                  if (/(auto|scroll|hidden|clip)/.test(`${s.overflow}${s.overflowX}${s.overflowY}`)) {
                    const ar = a.getBoundingClientRect();
                    left = Math.max(left, ar.left);
                    right = Math.min(right, ar.right);
                    topY = Math.max(topY, ar.top);
                    bottom = Math.min(bottom, ar.bottom);
                  }
                }
                const onScreen = right > left && bottom > topY;
                const top = onScreen ? document.elementFromPoint((left + right) / 2, (topY + bottom) / 2) : null;
                const outlined = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
                const shadow = cs.boxShadow !== 'none';
                const all = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'));
                return {
                  key: `${el.tagName}-${all.indexOf(el)}`,
                  name: `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 24) ?? ''}`,
                  visibleIndicator: outlined || shadow,
                  obscured: !onScreen || (!!top && top !== el && !el.contains(top)),
                  offscreen: !onScreen,
                };
              });
              if (!info) continue;
              if (info.key === lastFocus) repeatCount++;
              else {
                lastFocus = info.key;
                repeatCount = 1;
              }
              if (repeatCount > 5) problems.push(`${vp.name} possible keyboard trap: ${info.name}`);
              if (!info.visibleIndicator) problems.push(`${vp.name} no focus indicator: ${info.name}`);
              if (info.offscreen) problems.push(`${vp.name} focus offscreen: ${info.name}`);
              else if (info.obscured) problems.push(`${vp.name} focus obscured: ${info.name}`);
            }
          }
          expect(problems).toEqual([]);
        });
      });
    }
  }
}

// UT-REN5: reflow at 320px and 320x256 (400% zoom of 1280x1024) without horizontal scroll (WCAG 1.4.10)
test('no horizontal scroll at 320px / 400% zoom', async ({ page }) => {
  for (const vp of [{ width: 320, height: 640 }, { width: 320, height: 256 }]) {
    await page.setViewportSize(vp);
    for (const route of routes) {
      await page.goto(pageUrl(route));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${vp.width}x${vp.height} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  }
});

// UT-REN8: WCAG 1.4.12 text spacing override must not cause horizontal scroll.
test('text spacing override does not break layout', async ({ page }) => {
  for (const vp of [{ width: 320, height: 640 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(vp);
    for (const route of routes) {
      await page.goto(pageUrl(route));
      await page.addStyleTag({
        content:
          '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }' +
          'p { margin-bottom: 2em !important; }',
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${vp.width}px with text spacing overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  }
});

// UT-MOT7: report controls that show no visual press response. Candidate report only; never fail on this.
test('press feedback: report controls with no :active change', async ({ page }, testInfo) => {
  await page.goto(pageUrl(routes[0]));
  const controls = page.locator('button:visible, [role="button"]:visible');
  const count = Math.min(await controls.count(), 20);
  const missing: string[] = [];
  for (let i = 0; i < count; i++) {
    const control = controls.nth(i);
    const box = await control.boundingBox();
    if (!box || box.width === 0 || box.height === 0) continue;
    await control.scrollIntoViewIfNeeded();
    const rest = await control.evaluate((el) => {
      const cs = getComputedStyle(el);
      return `${cs.transform}|${cs.opacity}|${cs.backgroundColor}|${cs.boxShadow}`;
    });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(200);
    const active = await control.evaluate((el) => {
      const cs = getComputedStyle(el);
      return `${cs.transform}|${cs.opacity}|${cs.backgroundColor}|${cs.boxShadow}`;
    });
    await page.mouse.up();
    if (rest === active) missing.push((await control.textContent())?.trim().slice(0, 30) || '(icon button)');
  }
  testInfo.annotations.push({ type: 'ut-mot7-candidates', description: `${missing.length} control(s) show no press change` });
  await testInfo.attach('press-feedback-candidates.json', {
    body: JSON.stringify(missing, null, 2),
    contentType: 'application/json',
  });
});
