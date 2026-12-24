import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createServer } from "vite";

const server = await createServer({
  configFile: "vite.config.ts",
  appType: "custom",
  server: { middlewareMode: true },
});

try {
  const { compileFailures, scanText } = await server.ssrLoadModule("/src/lib/engine.ts");
  assert.equal(compileFailures.length, 0, `browser engine failed to compile: ${JSON.stringify(compileFailures)}`);

  const catalogue = JSON.parse(
    await readFile(new URL("../repo-kit/rules/ui-tripwire-rules.json", import.meta.url), "utf8"),
  );
  const staticRules = catalogue.rules.filter((rule) => rule.detect === "static");
  assert.equal(staticRules.length, 52, "expected 52 static rules");

  for (const rule of staticRules) {
    const directory = new URL(`./fixtures/rules/${rule.id}/`, import.meta.url);
    const files = await readdir(directory);
    for (const kind of ["positive", "negative"]) {
      const file = files.filter((name) => name.startsWith(`${kind}.`));
      assert.equal(file.length, 1, `${rule.id} needs one ${kind} fixture`);
      const text = await readFile(new URL(file[0], directory), "utf8");
      const hit = scanText(text).some((item) => item.rule.id === rule.id);
      if (kind === "positive") assert.ok(hit, `${rule.id}: positive fixture did not match in the browser engine`);
      else assert.ok(!hit, `${rule.id}: negative fixture matched in the browser engine`);
    }
  }
  console.log(`Rule fixtures OK in browser engine: ${staticRules.length} rules`);
} finally {
  await server.close();
}
