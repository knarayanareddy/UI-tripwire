import { expect, test } from "@playwright/test";

// Extended checks for G6. Each check states what it does and does not prove.
const LONG_TOKEN = "Supercalifragilisticexpialidocious".repeat(3);

test("print media emulation keeps content visible and within width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
  await page.goto("/");
  // Browser print emulation only. It does not check paper size, page breaks or PDF output.
  const report = await page.evaluate(() => {
    const main = document.querySelector("main");
    const rect = main?.getBoundingClientRect();
    return {
      textLength: (document.body.innerText ?? "").trim().length,
      mainVisible: !!rect && rect.width > 0 && rect.height > 0,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  expect(report.textLength).toBeGreaterThan(0);
  expect(report.mainVisible).toBe(true);
  expect(report.overflow).toBeLessThanOrEqual(0);
});

test("emulated dark color scheme keeps the default light palette", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  // The handbook has no dark theme. This confirms an OS dark preference does not swap the palette.
  const colors = await page.evaluate(() => ({
    background: getComputedStyle(document.documentElement).backgroundColor,
    text: getComputedStyle(document.body).color,
  }));
  expect(colors.background).toBe("rgb(230, 233, 227)");
  expect(colors.text).toBe("rgb(13, 18, 16)");
});

test("long-string injection does not cause horizontal scroll", async ({ page }) => {
  for (const viewport of [{ width: 320, height: 640 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    // Stress the layout with leaf text. This is DOM injection, not real translated copy.
    await page.evaluate((token) => {
      const root = document.querySelector("main") ?? document.body;
      const leaves = Array.from(root.querySelectorAll("h1, h2, h3, h4, p, li, button, a, label, th, td"));
      let changed = 0;
      for (const el of leaves) {
        if (changed >= 30) break;
        if (el.children.length > 0 || !el.textContent?.trim()) continue;
        el.textContent = `${el.textContent.trim()} ${token} [Ẽẋṫṟå åççëñṫëḋ ṫëẋṫ]`;
        changed += 1;
      }
    }, LONG_TOKEN);
    const report = await page.evaluate(() => {
      const root = document.documentElement;
      const offenders: string[] = [];
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (rect.right > root.clientWidth + 1 || rect.left < -1) {
          offenders.push(`${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 60)}" [${Math.round(rect.left)}..${Math.round(rect.right)}]`);
        }
      }
      return { overflow: root.scrollWidth - root.clientWidth, offenders: offenders.slice(0, 10) };
    });
    expect(report.overflow, `${viewport.width}px overflow: ${JSON.stringify(report.offenders, null, 2)}`).toBeLessThanOrEqual(0);
  }
});

test("touch input opens and closes the mobile sections menu", async ({ browser }, testInfo) => {
  const baseURL = typeof testInfo.project.use.baseURL === "string" ? testInfo.project.use.baseURL : "http://127.0.0.1:4173";
  const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  const toggle = page.locator('button[aria-controls="mobile-nav"]');
  await expect(toggle).toHaveText("Sections");
  await toggle.tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const mobileNav = page.locator("#mobile-nav");
  await expect(mobileNav).toBeVisible();
  await mobileNav.getByRole("link", { name: /Rules/ }).tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL(/#rules$/);
  await context.close();
});
