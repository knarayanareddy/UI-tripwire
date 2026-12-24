import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const KEY = "ui-tripwire-validation-lab:v2:V0-V10@1";
const LEGACY_KEY = "ui-tripwire-validation-lab-v1";

function subStep(page: Page, id: string): Locator {
  return page.locator("#validation-lab li").filter({ has: page.locator(`select[aria-label="Status for ${id}"]`) });
}

async function attachEvidence(
  page: Page,
  target: Locator,
  options: { result?: string; reviewer: string; targetCommit?: string; toolVersion?: string; environment?: string },
): Promise<void> {
  const details = target.locator("details").filter({ hasText: "Attach hashed evidence" });
  if ((await details.getAttribute("open")) === null) await details.locator("summary").click();
  const form = details.locator("form");
  await form.locator('input[name="artifact"]').setInputFiles({
    name: "evidence.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(`${options.reviewer}-${options.result ?? "pass"}-${Date.now()}-${Math.random()}`),
  });
  await form.locator('select[name="result"]').selectOption(options.result ?? "pass");
  await form.locator('input[name="reviewer"]').fill(options.reviewer);
  await form.locator('input[name="targetCommit"]').fill(options.targetCommit ?? "abc123");
  await form.locator('input[name="toolVersion"]').fill(options.toolVersion ?? "1.0.0");
  await form.locator('input[name="environment"]').fill(options.environment ?? "macOS Chromium");
  await form.locator('input[name="title"]').fill("Browser smoke run");
  await form.locator('button[type="submit"]').click();
  await expect(page.getByRole("status")).toContainText("Attached evidence.txt");
}

test("page loads and the roadmap marks ticks as self-ticked", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Trip the wire");
  for (const id of ["method", "roadmap", "rules", "toolchain", "prompts", "verdict", "kit", "validation-lab", "skill-review", "decisions"]) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await expect(page.locator("#roadmap")).toContainText("self-ticked and unevidenced");
  await expect(page.locator("#roadmap").getByText("passed", { exact: true })).toHaveCount(0);

  const before = await page.locator("#roadmap article input[type='checkbox']").count();
  expect(before).toBeGreaterThan(0);
  const firstSubStep = page.locator("#roadmap article").locator("ul.mt-3 input[type='checkbox']").first();
  await firstSubStep.check();
  await expect(page.locator("#roadmap article")).toContainText(/1\/\d+ sub-steps self-ticked/);

  await page.locator("#roadmap").getByRole("button", { name: "Reset progress" }).click();
  await page.locator("#roadmap").getByRole("button", { name: "Yes, reset" }).click();
  await expect(firstSubStep).not.toBeChecked();
  await expect(page.locator("#roadmap article")).toContainText(/0\/\d+ sub-steps self-ticked/);
  expect(pageErrors).toEqual([]);
});

test("rule catalogue shows honest basis labels and filters", async ({ page }) => {
  await page.goto("/");

  await page.locator("#rule-basis").selectOption("author-judgment");
  await expect(page.locator("#rules")).toContainText("showing 11 of 80");
  const firstRule = page.locator("#rules details").first();
  await firstRule.locator("summary").click();
  await expect(firstRule).toContainText("UT-TYP5");
  await expect(firstRule).toContainText("Basis: Author judgement.");
  await expect(firstRule).toContainText("not an externally validated threshold");
  const samRule = page.locator("#rules details").filter({ has: page.locator("summary").getByText("UT-SAM1", { exact: true }) });
  await samRule.locator("summary").click();
  await expect(samRule).toContainText("Not a measurement");

  await page.locator("#rule-basis").selectOption("tool-heuristic");
  await expect(page.locator("#rules")).toContainText("showing 40 of 80");
  await expect(page.locator("#rules details").first()).toContainText("heuristic only");

  await page.locator("#rule-basis").selectOption("accessibility-standard");
  await expect(page.locator("#rules")).toContainText("showing 22 of 80");
});

test("validation lab derives done, failed and stale from evidence", async ({ page }) => {
  await page.goto("/");
  await page.locator("#phase-filter").selectOption("V0");
  const target = subStep(page, "V0.1.a");
  const status = target.locator("[data-effective-status]");
  await expect(status).toContainText("Not started");

  await attachEvidence(page, target, { reviewer: "Alex", targetCommit: "old123" });
  await expect(status).toContainText("In progress");

  await attachEvidence(page, target, { reviewer: "Sam", targetCommit: "old123" });
  await expect(status).toContainText("Done · evidence quorum met");

  await attachEvidence(page, target, { reviewer: "Alex", result: "fail", targetCommit: "old123" });
  await expect(status).toContainText("Failed · latest evidence");

  await attachEvidence(page, target, { reviewer: "Alex", targetCommit: "old123" });
  await attachEvidence(page, target, { reviewer: "Sam", targetCommit: "old123" });
  await expect(status).toContainText("Done · evidence quorum met");

  await page.locator("#target-commit").fill("new456");
  await expect(status).toContainText("Stale · target commit changed");
});

test("validation lab exclusion, export and import round trip", async ({ page }) => {
  await page.goto("/");
  await page.locator("#phase-filter").selectOption("V0");
  const target = subStep(page, "V0.1.b");
  const select = target.locator('select[aria-label="Status for V0.1.b"]');
  await select.selectOption("blocked");
  await expect(target.locator("[data-effective-status]")).toContainText("Not started");
  await expect(page.getByRole("status")).toContainText("Add reason of at least 10 characters, approver, date (YYYY-MM-DD), revisit trigger");

  await target.locator("textarea").fill("Blocked until the corpus licence is signed");
  await target.locator('input[placeholder="Who approved this exclusion"]').fill("Priya");
  await target.locator('input[placeholder="2026-12-19"]').fill("2026-02-30");
  await target.locator('input[placeholder="When should this exclusion be reviewed again?"]').fill("At beta launch");
  await expect(target.locator("[data-effective-status]")).toContainText("Not started");
  await target.locator('input[placeholder="2026-12-19"]').fill("2026-12-19");
  await expect(target.locator("[data-effective-status]")).toContainText("Blocked");
  await expect(page.getByRole("status")).toContainText("Saved blocked");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export local ledger" }).click(),
  ]);
  const exportedPath = await download.path();
  const exported = JSON.parse(await readFile(exportedPath, "utf8"));
  expect(exported.schemaVersion).toBe(2);
  expect(exported.pathwayId).toBe("V0-V10");
  expect(exported.pathwayVersion).toBe("1");
  expect(exported.appVersion).toBe("1.0.0");
  expect(exported.claimStatus).toBe("draft");
  expect(exported.entries["V0.1.b"].status).toBe("blocked");
  expect(exported.entries["V0.1.b"].approver).toBe("Priya");

  const importInput = page.locator('#validation-lab input[type="file"][accept*="json"]');
  importInput.setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"schemaVersion": 1}') });
  await expect(page.getByRole("status")).toContainText("Import rejected");

  const replacement = {
    ...exported,
    entries: {
      "V0.1.c": {
        ...exported.entries["V0.1.b"],
        status: "out_of_scope",
        reason: "Imported from another ledger",
      },
    },
  };
  page.once("dialog", (dialog) => void dialog.accept());
  await importInput.setInputFiles({
    name: "ledger.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replacement)),
  });
  await expect(page.getByRole("status")).toContainText("Imported 1 sub-step records from ledger.json");
  await expect(subStep(page, "V0.1.b").locator("[data-effective-status]")).toContainText("Not started");
  await expect(subStep(page, "V0.1.c").locator("[data-effective-status]")).toContainText("Out of scope");
});

test("validation lab keeps legacy v1 data and rejects malformed saved data", async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, '{"old":true}');
  }, LEGACY_KEY);
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("A legacy v1 ledger exists in this browser");
  expect(await page.evaluate((key) => localStorage.getItem(key), LEGACY_KEY)).toBe('{"old":true}');

  await page.evaluate((key) => localStorage.setItem(key, "{not json"), KEY);
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Saved lab data was malformed");
  expect(await page.evaluate((key) => localStorage.getItem(key), LEGACY_KEY)).toBe('{"old":true}');
});
