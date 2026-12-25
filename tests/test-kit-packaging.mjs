import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "vite";
import JSZip from "jszip";

const server = await createServer({
  configFile: "vite.config.ts",
  appType: "custom",
  server: { middlewareMode: true },
});

try {
  const { kitFiles, kitPaths } = await server.ssrLoadModule("/src/data/kit.ts");
  const zip = new JSZip();
  for (const path of kitPaths) zip.file(path, kitFiles[path]);

  const bytes = await zip.generateAsync({ type: "nodebuffer" });
  const archive = await JSZip.loadAsync(bytes);
  const paths = Object.keys(archive.files).filter((path) => !archive.files[path].dir).sort();
  const requiredPaths = [
    "README.md",
    "docs/METHOD.md",
    "docs/ROADMAP.md",
    "docs/RULES.md",
    "docs/TOOLCHAIN.md",
    "prompts/MASTER-PROMPT.md",
    "prompts/PHASE-PROMPTS.md",
    "rules/ui-tripwire-rules.json",
    "scripts/ui_tripwire.py",
    "skill/ui-tripwire/SKILL.md",
    "templates/REPORT.md",
    "templates/COVERAGE.md",
    "templates/USER-SESSION.md",
    "templates/findings.schema.json",
    "templates/lint/README.md",
    "templates/lint/eslint.config.mjs",
    "templates/lint/stylelint.config.mjs",
    "templates/lint/htmlvalidate.config.mjs",
    "templates/playwright/a11y.spec.ts",
    "templates/playwright/focus-visible.spec.ts",
    "templates/playwright/focus-visible.ts",
    "templates/playwright/aria-snapshot.spec.ts",
    "templates/playwright/resilience.spec.ts",
    "templates/playwright/screenshot-matrix.spec.ts",
    "templates/playwright/visual-regression.spec.ts",
    "github/workflows/ui-tripwire.yml",
    ".uitripwireignore",
    "evidence/.gitkeep",
  ];

  for (const path of requiredPaths) assert.ok(paths.includes(path), `kit archive is missing ${path}`);
  assert.equal(paths.length, kitPaths.length, "archive contents should match the file browser list");
  assert.ok(!paths.includes(".github/workflows/ui-tripwire.yml"), "the placeholder workflow must remain inert");

  const text = async (path) => archive.file(path).async("string");
  const readme = await text("README.md");
  const roadmap = await text("docs/ROADMAP.md");
  const rules = JSON.parse(await text("rules/ui-tripwire-rules.json"));
  const workflow = await text("github/workflows/ui-tripwire.yml");
  const scanner = await text("scripts/ui_tripwire.py");

  assert.ok(readme.includes("scripts/ui_tripwire.py"), "portable README should use flattened kit paths");
  assert.ok(!readme.includes("repo-kit/scripts/"), "portable README must not retain source-repo prefixes");
  assert.equal((roadmap.match(/^## Phase \d+:/gm) ?? []).length, 14, "generated roadmap must include phases 0-13");
  const committedRoadmap = await readFile(new URL("../repo-kit/docs/ROADMAP.md", import.meta.url), "utf8");
  assert.equal(committedRoadmap, roadmap, "committed repo-kit/docs/ROADMAP.md must match the generated roadmap");
  const generatedRules = await text("docs/RULES.md");
  const committedRules = await readFile(new URL("../repo-kit/docs/RULES.md", import.meta.url), "utf8");
  assert.equal(committedRules, generatedRules, "committed repo-kit/docs/RULES.md must match the generated rules doc");
  assert.equal(rules.rules.length, 80, "catalogue should include all rules");
  assert.ok(workflow.includes("/repo-kit/scripts/ui_tripwire.py"), "CI template must use the trusted source repository path");
  assert.ok(workflow.includes("--no-ignore"), "CI template must not trust ignore rules from the PR under test");
  assert.ok(scanner.includes("--no-ignore"), "portable scanner should expose the CI-safe ignore option");

  const visualTemplate = await text("templates/playwright/visual-regression.spec.ts");
  assert.ok(visualTemplate.includes("toHaveScreenshot("), "visual regression template should use toHaveScreenshot");
  assert.ok(visualTemplate.includes("--update-snapshots"), "visual regression template should show how to write baselines");
  assert.ok(visualTemplate.includes("snapshotPathTemplate"), "visual regression template should explain the baseline path");
  assert.ok(/font|OS/i.test(visualTemplate) && /flake/i.test(visualTemplate), "visual regression template should state flake limits");
  assert.ok(/not a WCAG/i.test(visualTemplate), "visual regression template must state it is not a WCAG audit");

  const eslintTemplate = await text("templates/lint/eslint.config.mjs");
  const stylelintTemplate = await text("templates/lint/stylelint.config.mjs");
  const htmlvalidateTemplate = await text("templates/lint/htmlvalidate.config.mjs");
  const lintReadme = await text("templates/lint/README.md");
  for (const [name, content] of [
    ["eslint", eslintTemplate],
    ["stylelint", stylelintTemplate],
    ["html-validate", htmlvalidateTemplate],
    ["lint README", lintReadme],
  ]) {
    assert.ok(/static-only|\bstatic\b/i.test(content), `${name} template must state its static limit`);
    assert.ok(/not (a )?WCAG conformance/i.test(content), `${name} template must state it is not a WCAG conformance result`);
  }
  assert.ok(eslintTemplate.includes("flatConfigs.recommended"), "ESLint template should use the jsx-a11y flat config");
  assert.ok(stylelintTemplate.includes("'color-no-hex'"), "Stylelint template should flag raw hex colors");
  assert.ok(stylelintTemplate.includes("'declaration-no-important'"), "Stylelint template should flag !important");
  assert.ok(htmlvalidateTemplate.includes("html-validate:recommended"), "html-validate template should use the recommended preset");

  console.log(`Portable kit archive OK: ${paths.length} files, ${bytes.length} bytes`);
} finally {
  await server.close();
}
