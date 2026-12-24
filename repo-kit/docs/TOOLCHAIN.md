# Toolchain and reference guide

Tool choice follows the question. No single skill, AI agent, scanner, or design checklist proves a UI is good. Use tools as independent perspectives, pin versions/SHAs in CI, and re-check upstream docs because projects change. Everything below is optional unless the audit plan names it as required.

## From the user-provided thread

The thread’s eight picks provide a useful starting map, not an endorsement or a complete audit standard:

| Tool/resource | Good use in this method | Phase | Caution / source |
| --- | --- | --- | --- |
| Frontend Design | Produce a product-specific design plan from audience, purpose, content, and constraints | 2, 4, 12 | Use as a proposal; independently review the result. [Anthropic skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) |
| UI UX Pro Max | Explore coherent palette/type/style directions and design references | 2, 4, 12 | Generated options are hypotheses, not user validation. [Project](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) |
| Impeccable | Critique/audit an existing UI; identify high-impact changes and document design constraints | 2–5, 12 | Treat model critique as a candidate list. [Project](https://github.com/pbakaus/impeccable) |
| Taste Skill | Evaluate hierarchy, density, and what deserves emphasis | 4, 5, 12 | “Taste” is contextual; require product rationale and evidence. [Project](https://github.com/Leonxlnx/taste-skill) |
| shadcn/ui skills | Inspect/reuse the project’s existing component system and implementation conventions | 9, 12 | A component library is not a finished brand or accessible experience. [Skills docs](https://ui.shadcn.com/docs/skills) |
| Design Engineering / Emil Kowalski skills | Review motion timing, interaction feedback, and frontend craft | 8, 9 | Apply motion only when it improves feedback or comprehension. [Skills](https://github.com/emilkowalski/skills) |
| Figma Implement Design / MCP | Compare a known design frame with the built screen and iterate on fidelity | 9, 12 | Requires an authorized source frame and a pinned version; fidelity is not usability. [Figma MCP guide](https://github.com/figma/mcp-server-guide) |
| Web Interface Guidelines | Fast review prompts for common interaction/accessibility implementation issues | 3, 6–9 | The thread links this Vercel resource; verify current official location/content before CI dependence. [Guidelines](https://vercel.com/design/guidelines) |

## Deep-dive companions

| Tool / source | What it contributes | Suggested phase(s) | Limits |
| --- | --- | --- | --- |
| [SAAF Tripwire](https://github.com/knarayanareddy/saaf-tripwire) | Reference for pinned scope, deterministic guard, explicit coverage, evidence, independent disproof, severity, and honest reporting | 0, 1, 3, 10, 11, 13 | Security methodology needs translation; UX findings need rendered/user-context evidence. |
| [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) | Normative success criteria and techniques for applicable accessibility checks | 6, 7, 8 | Conformance is evaluated against full criteria and scope; a checklist or axe pass is not certification. |
| [WCAG-EM 2.0](https://www.w3.org/TR/wcag-em-2/) | Evaluation-method structure for defining scope, sampling pages/screens and reporting conformance | 1, 6, 11 | W3C Group Note, 2026-07-23. Covers web and apps; it is a method, not a pass/fail tool or certification. |
| [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) | Keyboard interaction patterns and semantics for common widgets | 6, 8 | Prefer native HTML when it meets the need; APG examples still need testing in target browsers/AT. |
| [Playwright](https://playwright.dev/docs/intro) | Route/state automation, screenshots, keyboard tests, repeatable browser setup | 1, 5–9, 12–13 | Screenshots do not test usability or assistive-technology support by themselves. |
| [axe-core](https://github.com/dequelabs/axe-core) / [axe Playwright](https://github.com/dequelabs/axe-core-npm) | Automated detection of a subset of accessibility issues on rendered pages | 6, 13 | False positives/negatives and incomplete criteria coverage; manually validate and complement. |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) / [web.dev CWV](https://web.dev/articles/vitals) | Lab diagnostics and current field performance metric guidance | 7, 13 | Lab and field results differ; thresholds/context may change. Record environment and date. |
| [ESLint JSX accessibility](https://github.com/jsx-eslint/eslint-plugin-jsx-a11y) | Early source-level feedback on common React accessibility patterns | 3, 6, 13 | Static rules cannot inspect all runtime behavior or visual contrast. |
| [Storybook](https://storybook.js.org/docs) | Isolated component states and design-system documentation | 1, 5, 9, 13 | Validate the real application routes too; component stories can hide integration defects. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Structured design critique and project design documentation | 2, 4, 5, 12 | Do not accept model-generated judgments as findings without reproduction. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Searchable design guidance and design-system direction | 2, 4, 12 | Verify source, license, compatibility, and current install instructions upstream. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Challenge hierarchy and common page patterns | 4, 5, 12 | Avoid aesthetic gatekeeping; ground conclusions in intent and use. |
| [ui-ux-ai-slop-fixer](https://github.com/SEOKLZ/ui-ux-ai-slop-fixer) | Experimental prompts/heuristics aimed at common AI-generated UI patterns | 4, 12 | Treat “slop” labels as hypotheses and verify the current repository. |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | Practical implementation-oriented review heuristics | 3, 6–9 | Third-party guidance is not a standards conformance result. |
| [Figma MCP server guide](https://github.com/figma/mcp-server-guide) | Design-frame context for agent-assisted implementation and comparison | 9, 12 | Use least-privilege access and authorized design files; review diffs. |

### Human methods to pair with automation

- **Task walkthrough / cognitive walkthrough:** take a defined user goal, inspect each action and ask whether a first-time user will know what to do, see the result, and recover from an error. Use phases 1 and 5.
- **Nielsen heuristics:** prompts for visibility, real-world match, control, consistency, error prevention/recovery, recognition, efficiency, minimalism, error recovery, and help. Score for prioritization only; do not mistake a reviewer score for usability research.
- **WCAG 2.2 AA evaluation:** select applicable success criteria, observe the interface in scope, document outcomes and exceptions, and have a qualified evaluator assess conformance if a formal claim is needed.
- **Distinctiveness / anti-sameness review:** define user/product positioning first, compare direct and adjacent references, and test whether product-specific choices are recognizable. Do not blacklist a typeface, palette, or layout in isolation.

## Suggested setup profiles

### Quick source triage (no browser)

```bash
python3 -P repo-kit/scripts/ui_tripwire.py rules
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --format json --output findings.json
```

### Browser evidence

Install Playwright in the target project, use the examples in `repo-kit/templates/playwright/`, and add axe integration for rendered checks. Define deterministic test data and routes before capturing. Follow the target project's package-manager instructions; inspect installation scripts because the project under review is untrusted.

Optional rendered-state examples in `repo-kit/templates/playwright/` skip unless their env switch is set:

- `resilience.spec.ts`: `UT_RTL=1` sets document direction to RTL and checks overflow; `UT_LONG_TEXT=1` injects a long unbroken token and accented pseudo-text into leaf nodes; `UT_PRINT=1` emulates print media; `UT_OFFLINE=1` reloads with failed API requests selected by `UT_API_GLOB` (default `**/api/**`) and `UT_OFFLINE_MODE=500|abort`.
- `aria-snapshot.spec.ts`: `UT_ARIA_SNAPSHOTS=1` compares ARIA snapshots of the first present landmarks (`banner`, `navigation`, `main`, `contentinfo`) and up to three visible forms. Run once with `--update-snapshots`, review every generated `.aria.yml` file, commit it, then rerun without `--update-snapshots`.
- `visual-regression.spec.ts`: optional `toHaveScreenshot` baselines for stable pages only, with `UT_VISUAL=1`. Generate baselines with `--update-snapshots` in the same OS, browser and font stack as CI, review every PNG, and commit only intended changes. Tune sensitivity with `UT_MAX_DIFF_PIXEL_RATIO` (default 0.01) and `UT_PIXEL_THRESHOLD` (default 0.2). Baselines live next to the test file by default, following `snapshotPathTemplate` in the Playwright config. Font rasterization, antialiasing, browser updates, OS differences, dynamic data and animations cause flake; mask dynamic regions and keep thresholds small. No hosted visual service is used.
- Limits: DOM injection and browser emulation on the routes you list are not translation review, a paper/PDF check, a real outage or service-worker test, or an accessibility audit. ARIA snapshots record one state; they do not prove the accessibility tree is correct. Visual baselines are sensitive to fonts, OS and browser versions, and thresholds can mask small real changes. Do not claim coverage for screens you did not render.

### Optional linter config examples

Static source-level linters can catch some issues before rendering. They are optional, are not installed by this repo, and are not a WCAG conformance result:

- `repo-kit/templates/lint/eslint.config.mjs`: ESLint flat config with `eslint-plugin-jsx-a11y` for JavaScript/JSX source.
- `repo-kit/templates/lint/stylelint.config.mjs`: Stylelint rules `color-no-hex` (use design tokens) and `declaration-no-important`.
- `repo-kit/templates/lint/htmlvalidate.config.mjs`: html-validate `recommended` preset for static or built HTML. Copy it to `.htmlvalidate.mjs` or pass `--config`.

See `repo-kit/templates/lint/README.md` for pinned versions checked on 2026-12-23, install and run commands, and limits. A clean lint run does not check rendered DOM, contrast, keyboard flow, layout, motion or runtime states. Do not claim coverage for files or screens not linted or rendered.

### Agent-assisted review

Use the master/phase prompts with a pinned commit and explicit product brief. The agent must provide file/route, state, viewport, evidence, repro, disproof attempt, impact, and limits. Do not give a model credentials or ask it to modify the reviewed copy.

## Supply-chain and privacy practices

- Pin GitHub Actions to full SHAs; review `permissions`, checkout credential persistence, and any third-party action before use.
- Do not install an unknown skill into a privileged environment without reading its source and required permissions.
- Use synthetic data and no production credentials. Treat screenshots, reports, copied source lines, and model-generated tool output as potentially sensitive.
- Keep all audit data local/private unless you have authorization to share it. Never put user/project secrets in public prompts or issue reports.
- Re-check upstream install names, license, compatibility, and current maintenance before relying on any project listed above.

## Optional references added after the ten-skill review

Read each skill file and pin a commit before use. Run them on a staging copy. Their output is a candidate, not evidence.

- [better-ui](https://github.com/jakubkrehel/skills): surface and icon polish. Source of the UT-REN9 idea.
- [improve-animations and apple-design](https://github.com/emilkowalski/skills): motion audit and gesture guidance.

Per-skill verdicts, including three that are not recommended, are in `docs/SKILL-VETTING.md` in the UI-tripwire repository.
