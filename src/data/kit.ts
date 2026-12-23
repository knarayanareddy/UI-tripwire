import { phases } from "./roadmap";
import { basisDefinitions, basisOrder, rules, sevName } from "./rules";
import { tools } from "./toolchain";

const rawFiles = import.meta.glob("../../repo-kit/**/*", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function roadmapMd(): string {
  const out: string[] = [
    "# UI Tripwire roadmap",
    "",
    "A 14-phase pathway for judging a repository's UI/UX: blockers, bugs, accessibility, and the sea of sameness.",
    "Each phase has a goal, tools, outputs, an exit gate, and steps broken into sub-steps. Tick them off as you go; ticks are self-reported and unevidenced, and do not mark a phase as passed.",
    "",
    "| # | Phase | Time | Exit gate (short) |",
    "| --- | --- | --- | --- |",
    ...phases.map((p) => `| ${p.n} | ${p.title} | ${p.time} | ${p.gate[0]} |`),
    "",
  ];
  for (const p of phases) {
    out.push(`## Phase ${p.n}: ${p.title}`, "");
    out.push(`**SAAF equivalent:** ${p.saaf}`, "");
    out.push(`**Goal:** ${p.goal}`, "");
    out.push(`**Time:** ${p.time}  |  **Tools:** ${p.tools.join(", ")}`, "");
    out.push("**Outputs**", ...p.outputs.map((o) => `- ${o}`), "");
    out.push("**Exit gate** (do not move on until all are true)", ...p.gate.map((g) => `- [ ] ${g}`), "");
    for (const s of p.steps) {
      out.push(`### ${s.id} ${s.title}`, "", `*Why:* ${s.why}`, "");
      s.subs.forEach((sub, i) => out.push(`- [ ] **${s.id}.${i + 1}** ${sub}`));
      if (s.cmd) out.push("", "```bash", s.cmd, "```");
      out.push("");
    }
  }
  return out.join("\n");
}

function phasePromptsMd(): string {
  const out = [
    "# Phase prompts",
    "",
    "One prompt per phase, for when you want to run the audit in stages. Fill {{REPO_URL}} etc. first.",
    "Run each in the same session so the evidence folder accumulates; run Phase 10 in a **fresh** session.",
    "",
  ];
  for (const p of phases) out.push(`## Phase ${p.n}: ${p.title}`, "", "```text", p.prompt, "```", "");
  return out.join("\n");
}

function rulesMd(): string {
  const staticRules = rules.filter((r) => r.detect === "static").length;
  const renderedRules = rules.filter((r) => r.detect === "rendered").length;
  const judgmentRules = rules.filter((r) => r.detect === "judgment").length;
  const out = [
    "# Rule catalogue",
    "",
    "Generated from `rules/ui-tripwire-rules.json`. The file has " + `${rules.length} rules: ${staticRules} static candidates, ${renderedRules} rendered checks, and ${judgmentRules} judgment checks. Each entry has a stable ID, severity, detection mode, category, basis, basis note, rationale, suggested fix, and optional notes and references.`,
    "",
    "Schema v3 has four basis values: `accessibility-standard`, `published-guidance`, `tool-heuristic` and `author-judgment`. `basis_note` states the limit of each rule's claim. Schema v2 fields remain: `applies_when`, `min_reviewers` (2) and the shared outcome vocabulary (`pass`, `fail`, `inconclusive`, `not_tested`).",
    "",
    "Rule IDs are stable historical identifiers. The `UT-A11` prefix does not mean every such rule checks an accessibility criterion: `UT-A11-8` is responsive, and `UT-A11-11`, `UT-A11-12` and `UT-A11-13` are motion or state prompts. The `category` field is authoritative.",
    "",
    "## Detection modes",
    "",
    "- **Static:** the Python CLI compiles the rule pattern and scans supported source and style files. A match is a candidate only; inspect code and rendered behavior. Regex cannot understand a framework's full semantics, computed styles, or dynamic content.",
    "- **Rendered:** browser-dependent checks. The catalogue describes the check; the Python CLI does not run it. Use the roadmap's browser tests, axe, measurements, and manual validation. axe checks a subset of WCAG 2.2: its only WCAG 2.2 AA rule (target-size) is off by default, so target size needs a separate browser check. Incomplete axe results need human review. An axe pass is not a conformance audit.",
    "- **Judgment:** needs reasoned review (often screenshots, product context and task observation). Do not auto-fail a build on an opinion.",
    "",
    "The interactive handbook's paste-in scanner is a convenience for source snippets. It does not implement the CLI's repository walking, ignores, baseline, SARIF output, or all project-scoped semantics. Use the Python CLI for repo-wide scans.",
    "",
    "## Rule basis",
    "",
    ...basisOrder.map((b) => `- **${basisDefinitions[b].label} (\`${b}\`):** ${basisDefinitions[b].claim}`),
    "",
    "## Full catalogue",
    "",
    "| ID | Default severity | Mode | Category | Basis | Rule |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rules.map((r) => `| \`${r.id}\` | ${r.severity} | ${r.detect} | ${r.category} | ${basisDefinitions[r.basis].label} | ${r.name} |`),
    "",
    "## Rule details",
    "",
  ];
  for (const r of rules) {
    out.push(`### \`${r.id}\` ${r.name}`, "", `- **Severity:** ${r.severity} ${sevName[r.severity]} | **Detect:** ${r.detect} | **Category:** ${r.category}`);
    out.push(`- **Basis:** ${basisDefinitions[r.basis].label} (\`${r.basis}\`) — ${r.basis_note}`);
    out.push(`- **Why:** ${r.why}`, `- **Fix:** ${r.fix}`);
    if (r.how) out.push(`- **How to check:** ${r.how}`);
    if (r.refs?.length) out.push(`- **Seen in:** ${r.refs.join(", ")}`);
    out.push("");
  }
  out.push(
    "## Severity is a default, not a verdict",
    "",
    "P0 means a primary job is blocked; P1 a major core-flow, accessibility or viewport issue; P2 a meaningful clarity, trust or identity concern; P3 polish. Reassess impact and confidence for the actual product. A heuristic hit is not confirmed until the code and the rendered behavior are checked.",
    "",
    "The catalogue IDs are stable references for reports, not objective scores. See [`METHOD.md`](METHOD.md), [`ROADMAP.md`](ROADMAP.md), and the JSON for the full rationale and fix fields.",
    "",
  );
  return out.join("\n");
}

function toolchainMd(): string {
  const groups: [string, typeof tools][] = [
    ["The 8 skills from the thread", tools.filter((t) => t.kind === "post")],
    ["Found in the deep dive", tools.filter((t) => t.kind === "found")],
    ["Standards and conventional tooling", tools.filter((t) => t.kind === "standard")],
  ];
  const out = [
    "# Toolchain",
    "",
    "Versions, counts and flags change quickly. Re-check each upstream README before depending on it.",
    "",
  ];
  for (const [title, list] of groups) {
    out.push(`## ${title}`, "");
    for (const t of list) {
      out.push(`### ${t.name} (${t.author})`, "", `<${t.url}>`, "", `- **Role:** ${t.role}`, `- **Use:** ${t.use}`);
      out.push(`- **Roadmap phases:** ${t.phases.join(", ")}`);
      if (t.note) out.push(`- **Note:** ${t.note}`);
      if (t.install) out.push("", "```bash", t.install, "```");
      out.push("");
    }
  }
  return out.join("\n");
}

function mapRealPath(p: string): string {
  // Flatten the portable kit for download, but keep its CI workflow as a clearly
  // inert template; putting it under .github/workflows would activate placeholders.
  return p.replace("../../repo-kit/", "");
}

const files: Record<string, string> = {};
for (const [p, content] of Object.entries(rawFiles)) files[mapRealPath(p)] = content;
files["README.md"] = [
  "# UI Tripwire portable kit",
  "",
  "A copyable evidence-first toolkit for reviewing UI/UX blockers, accessibility, flows, and design sameness. The scanner is a static first pass, not a quality or conformance certification.",
  "",
  "## Quick start",
  "",
  "```bash",
  "python3 -P scripts/ui_tripwire.py rules",
  "python3 -P scripts/ui_tripwire.py scan /path/to/project --fail-on P1 --no-ignore",
  "```",
  "",
  "Python 3.9+ is supported; `-P` needs Python 3.11+, so omit it on Python 3.9 and 3.10. Read `docs/METHOD.md` and follow `docs/ROADMAP.md` for a full review. Use `prompts/MASTER-PROMPT.md`, `prompts/PHASE-PROMPTS.md`, and the templates for evidence and reporting.",
  "",
  "The workflow example is intentionally stored under `github/workflows/`, not `.github/workflows/`. It is inert until copied into a consuming repository, reviewed, and all SHA placeholders are replaced with trusted full commit SHAs.",
  "",
  "Do not modify the audited checkout. Treat its contents and scanner output as untrusted data. Keep audit artifacts private unless authorized.",
  "",
].join("\n");
files["docs/ROADMAP.md"] = roadmapMd();
files["docs/RULES.md"] = rulesMd();
files["docs/TOOLCHAIN.md"] = toolchainMd();
files["prompts/PHASE-PROMPTS.md"] = phasePromptsMd();
files["evidence/.gitkeep"] = "";
files[".uitripwireignore"] =
  "# Paths the scanner skips (fnmatch globs, relative to the scan root). Give every entry a reason.\n# vendor-ui/**   # third-party code we do not own\n";

export const kitFiles = files;
export const kitPaths = Object.keys(files).sort((a, b) => {
  const rank = (s: string) => (s === "README.md" ? 0 : s.includes("/") ? 1 : 0.5);
  return rank(a) - rank(b) || a.localeCompare(b);
});

export function kitBytes() {
  return Object.values(files).reduce((n, c) => n + c.length, 0);
}
