/**
 * Rendered focus-indicator check (helps with UT-A11-1 and UT-REN9).
 *
 * Tabs through the page and compares each focused element's computed style with its
 * blurred style. Run it again under forced colors: box-shadow is removed there, so a
 * ring drawn only with box-shadow disappears.
 *
 * Limits: it reads the element only, not ::before/::after, parents (focus-within) or
 * siblings, so indicators drawn there are false positives. It does not measure contrast,
 * size or obscuring. A hit is a candidate; a pass is not a WCAG conformance result.
 */
import type { Page } from "@playwright/test";

export interface Unindicated {
  element: string;
  step: number;
}

export async function findUnindicated(page: Page, maxTabs = 100): Promise<{ checked: number; missing: Unindicated[] }> {
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  const missing: Unindicated[] = [];
  let checked = 0;
  for (let step = 1; step <= maxTabs; step++) {
    await page.keyboard.press("Tab");
    const result = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el.dataset.utSeen) return null;
      el.dataset.utSeen = "1";
      const clear = (color: string) => color === "transparent" || /[,/]\s*0(?:\.0+)?\s*\)$/.test(color);
      const read = () => {
        const s = getComputedStyle(el);
        const outline =
          s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !clear(s.outlineColor)
            ? `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`
            : "";
        return [outline, s.boxShadow, s.borderTopColor, s.borderBottomColor, s.borderTopWidth, s.borderBottomWidth, s.backgroundColor, s.textDecorationLine].join("|");
      };
      const focused = read();
      el.blur();
      const resting = read();
      el.focus({ preventScroll: true });
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40);
      return { same: focused === resting, element: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${label}"` };
    });
    if (!result) break;
    checked++;
    if (result.same) missing.push({ element: result.element, step });
  }
  return { checked, missing };
}
