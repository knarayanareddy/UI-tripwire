import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// axe checks a subset of WCAG 2.2. Its only WCAG 2.2 AA rule (target-size) is off by default;
// the custom 24px test below covers target size instead. Incomplete axe results need human review.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
  { name: "narrow", width: 320, height: 640 },
];

for (const viewport of viewports) {
  test(`axe has no WCAG A/AA violations at ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    const { violations, incomplete } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const unresolved = incomplete.map((item) => ({
      id: item.id,
      impact: item.impact,
      targets: item.nodes.map((node) => node.target),
    }));
    await testInfo.attach(`axe-incomplete-${viewport.name}.json`, {
      body: JSON.stringify(unresolved, null, 2),
      contentType: "application/json",
    });
    const summary = violations.map((item) => ({
      id: item.id,
      impact: item.impact,
      help: item.help,
      targets: item.nodes.map((node) => node.target),
    }));
    expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
  });
}

test("no horizontal overflow at 320px and 390px", async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 256 : 800 });
    await page.goto("/");
    const report = await page.evaluate(() => {
      const root = document.documentElement;
      const overflows: string[] = [];
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (rect.right > root.clientWidth + 1 || rect.left < -1) {
          const style = getComputedStyle(el);
          if (style.visibility === "hidden" || style.display === "none") continue;
          let clipped = false;
          for (let parent = el.parentElement; parent; parent = parent.parentElement) {
            if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowX)) {
              clipped = true;
              break;
            }
          }
          if (clipped) continue;
          overflows.push(
            `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} class="${String(el.className).slice(0, 70)}" [${Math.round(rect.left)}..${Math.round(rect.right)}]`,
          );
        }
      }
      return {
        overflow: root.scrollWidth - root.clientWidth,
        offenders: overflows.slice(0, 20),
      };
    });
    expect(report.overflow, `width ${width}: ${JSON.stringify(report.offenders, null, 2)}`).toBeLessThanOrEqual(0);
  }
});

for (const viewport of viewports) {
  test(`keyboard focus is visible and not obscured at ${viewport.name}`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    // Reduced motion makes focus scrolling instant, so the check measures obstruction, not scroll timing.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.keyboard.press("Tab");
    if (browserName === "webkit") {
      // WebKit on macOS skips links with Tab unless Full Keyboard Access is on. Start at the
      // skip link directly so the traversal still begins at the top of the page.
      await page.locator('a[href="#main"]').focus();
    } else {
      await expect(page.locator(":focus")).toHaveText("Skip to content");
    }

    const problems: string[] = [];
    let lastFocus = "";
    let repeatCount = 0;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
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
        const outlined = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        const shadow = cs.boxShadow !== "none";
        const all = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'));
        return {
          key: `${el.tagName}-${all.indexOf(el)}`,
          name: `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 30) ?? ""}`,
          visibleIndicator: outlined || shadow,
          obscured: !onScreen || (!!top && top !== el && !el.contains(top)),
          offscreen: !onScreen,
        };
      });
      if (!info) continue;
      // A trap keeps focus on the same element; compare the element key, not its text label.
      if (info.key === lastFocus) repeatCount++;
      else {
        lastFocus = info.key;
        repeatCount = 1;
      }
      if (repeatCount > 5) problems.push(`possible keyboard trap: ${info.name}`);
      if (!info.visibleIndicator) problems.push(`no focus indicator: ${info.name}`);
      if (info.offscreen) problems.push(`focus offscreen: ${info.name}`);
      else if (info.obscured) problems.push(`focus obscured: ${info.name}`);
    }
    expect(problems).toEqual([]);
  });
}

test("text spacing and 400% zoom reflow do not cause horizontal scroll", async ({ page }) => {
  for (const viewport of [{ width: 320, height: 256 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.addStyleTag({
      content:
        "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }" +
        "p { margin-bottom: 2em !important; }",
    });
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow, `${viewport.width}x${viewport.height} overflow`).toBeLessThanOrEqual(0);
  }
});

test("forced colors mode keeps the page usable and axe-clean", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/");
  // Forced colors replaces author colors with system colors. axe's color-contrast check
  // cannot judge those colors, so it is disabled here. Check contrast in normal mode instead.
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).disableRules(["color-contrast"]).analyze();
  const summary = violations.map((item) => ({
    id: item.id,
    impact: item.impact,
    targets: item.nodes.map((node) => node.target),
  }));
  expect(summary, JSON.stringify(summary, null, 2)).toEqual([]);
});

test("motion follows the user preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const moving = await page.evaluate(() => {
    const el = document.querySelector(".rise");
    if (!el) return null;
    const style = getComputedStyle(el);
    return { name: style.animationName, duration: style.animationDuration };
  });
  expect(moving?.name).toBe("rise");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const reduced = await page.evaluate(() => {
    const toMs = (value: string) => Math.max(...value.split(",").map((part) => {
      const trimmed = part.trim();
      return trimmed.endsWith("ms") ? parseFloat(trimmed) : parseFloat(trimmed) * 1000;
    }));
    const results: string[] = [];
    for (const el of Array.from(document.querySelectorAll(".rise, .wire-draw, .press, .tick"))) {
      const style = getComputedStyle(el);
      const anim = toMs(style.animationDuration);
      const trans = toMs(style.transitionDuration);
      if (anim > 0.05 || trans > 0.05) {
        results.push(`${el.className}: animation ${style.animationDuration}, transition ${style.transitionDuration}`);
      }
    }
    return results;
  });
  expect(reduced).toEqual([]);
});

test("interactive targets meet the 24px minimum", async ({ page }, testInfo) => {
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    const small = await page.$$eval('a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"]', (elements) =>
      elements
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return false;
          const style = getComputedStyle(el);
          if (style.visibility === "hidden") return false;
          const parentText = el.parentElement?.textContent?.trim().length ?? 0;
          const ownText = el.textContent?.trim().length ?? 0;
          // WCAG 2.2 target-size exception: links inline in a sentence.
          if (el.tagName.toLowerCase() === "a" && style.display === "inline" && parentText > ownText) return false;
          return true;
        })
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width < 24 || rect.height < 24)
        .map(({ el, rect }) => `${el.tagName.toLowerCase()} ${Math.round(rect.width)}x${Math.round(rect.height)} ${el.textContent?.trim().slice(0, 30) ?? ""}`),
    );
    await testInfo.attach(`target-size-${viewport.name}.json`, {
      body: JSON.stringify(small, null, 2),
      contentType: "application/json",
    });
    expect(small, `${viewport.name} small targets`).toEqual([]);
  }
});
