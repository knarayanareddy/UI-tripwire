import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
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
    await page.setViewportSize({ width, height: 800 });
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

test("keyboard focus is visible and not obscured", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Reduced motion makes focus scrolling instant, so the check measures obstruction, not scroll timing.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Skip to content");

  const problems: string[] = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const left = Math.max(0, r.left);
      const right = Math.min(window.innerWidth, r.right);
      const topY = Math.max(0, r.top);
      const bottom = Math.min(window.innerHeight, r.bottom);
      const onScreen = right > left && bottom > topY;
      const top = onScreen ? document.elementFromPoint((left + right) / 2, (topY + bottom) / 2) : null;
      const outlined = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const shadow = cs.boxShadow !== "none";
      return {
        name: `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 30) ?? ""}`,
        visibleIndicator: outlined || shadow,
        obscured: !onScreen || (!!top && top !== el && !el.contains(top)),
        offscreen: !onScreen,
      };
    });
    if (!info) continue;
    if (!info.visibleIndicator) problems.push(`no focus indicator: ${info.name}`);
    if (info.offscreen) problems.push(`focus offscreen: ${info.name}`);
    else if (info.obscured) problems.push(`focus obscured: ${info.name}`);
  }
  expect(problems).toEqual([]);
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
