// The handbook's paste-in scanner must report the same rule:line pairs as the Python CLI.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";

const python = process.env.PYTHON ?? "python3";
const extensions = { web: ["tsx", "html"], style: ["css"], all: ["tsx", "html", "css"] };

const directory = await mkdtemp(path.join(tmpdir(), "ut-parity-"));
const server = await createServer({ configFile: "vite.config.ts", appType: "custom", server: { middlewareMode: true } });
try {
  const { scanText } = await server.ssrLoadModule("/src/lib/engine.ts");
  const { rules } = JSON.parse(await readFile("repo-kit/rules/ui-tripwire-rules.json", "utf8"));
  const kinds = new Map(rules.map((r) => [r.id, r.kinds ?? "web"]));

  const cases = [];
  for (const file of await readdir("tests/fixtures/parity")) {
    cases.push([file, await readFile(`tests/fixtures/parity/${file}`, "utf8")]);
  }
  for (const id of await readdir("tests/fixtures/rules")) {
    for (const file of await readdir(`tests/fixtures/rules/${id}`)) {
      cases.push([`${id}-${file}`, await readFile(`tests/fixtures/rules/${id}/${file}`, "utf8")]);
    }
  }

  const found = {};
  for (const [name, source] of cases) {
    const file = path.join(directory, name);
    await writeFile(file, source);
    const run = spawnSync(python, ["repo-kit/scripts/ui_tripwire.py", "scan", file, "--format", "json"], { encoding: "utf8" });
    assert.ok(run.status === 0 || run.status === 1, run.stderr);
    const cli = JSON.parse(run.stdout).findings.map((f) => `${f.rule}:${f.line}`).sort();
    const extension = name.split(".").pop();
    const browser = scanText(source)
      .filter((h) => extensions[kinds.get(h.rule.id)].includes(extension) || (kinds.get(h.rule.id) === "web" && ["js", "ts"].includes(extension)))
      .map((h) => `${h.rule.id}:${h.line}`)
      .sort();
    assert.deepEqual(browser, cli, `CLI and browser disagree on ${name}`);
    found[name] = cli;
    await rm(file);
  }

  assert.ok(found["per-match-exemption.tsx"].includes("UT-A11-1:1"));
  assert.ok(!found["per-match-exemption.tsx"].includes("UT-A11-1:2"));
  assert.ok(!found["arrow-before-alt.tsx"].some((hit) => /UT-(A11-2|PRF1):/.test(hit)));
  assert.ok(found["comparison-before-onclick.tsx"].includes("UT-A11-3:1"));
  assert.ok(!found["gt-in-attribute.html"].some((hit) => hit.startsWith("UT-A11-2:")));
  assert.ok(!found["unicode-before-tag.html"].some((hit) => hit.startsWith("UT-A11-2:")));
  assert.ok(found["generic-then-image.tsx"].includes("UT-A11-2:3"));
  assert.ok(found["focus-suppressed.tsx"].includes("UT-A11-1:1"));
  assert.ok(!found["focus-suppressed.tsx"].includes("UT-A11-1:2"));
  assert.ok(!found["focus-blocks.css"].includes("UT-A11-1:2"));
  assert.ok(found["focus-blocks.css"].includes("UT-A11-1:6"));
  assert.ok(found["focus-transparent.css"].includes("UT-A11-1:2"));
  assert.ok(found["svg-button.tsx"].includes("UT-A11-4:1"));
  assert.ok(!found["svg-button.tsx"].includes("UT-A11-4:2"));
  assert.ok(found["svg-button.tsx"].includes("UT-A11-4:3"));
  assert.ok(found["svg-button.tsx"].includes("UT-A11-4:4"));
  console.log(`Engine parity OK: ${cases.length} inputs`);
} finally {
  await server.close();
  await rm(directory, { recursive: true, force: true });
}
