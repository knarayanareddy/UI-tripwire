# Portable UI Tripwire kit

This directory is the copyable audit kit that accompanies the interactive handbook at the repository root. It reviews product interfaces for reproducible blockers, UX defects, accessibility barriers, implementation drift, and unexamined design defaults. It is intentionally not an automated “design quality score.”

## Quick use

```bash
# List every catalogue rule and its rationale
python3 -P repo-kit/scripts/ui_tripwire.py rules -v

# Static first pass on a project (the reviewed project can be anywhere)
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --fail-on P1 --no-ignore

# Machine-readable output, SARIF, or an accepted-finding baseline
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --format json --output findings.json --no-ignore
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --format sarif --output ui-tripwire.sarif --no-ignore
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --write-baseline .ui-tripwire-baseline.json
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --baseline .ui-tripwire-baseline.json
```

The scanner is standard-library only and uses Python 3.9+. `-P` (safe path mode, available only in Python 3.11+) prevents the current directory from shadowing Python modules. On Python 3.9 and 3.10, omit `-P`. The scanner does not execute project code. `--no-ignore` is recommended for audits/CI because a reviewed repository can modify its own `.uitripwireignore`; without it, local scans honor that file. Exit status: `0` no findings at/above the chosen threshold; `1` at least one finding meets it; `2` invalid input/configuration or another guard error.

The CLI scans candidate source/style patterns only. Static findings need validation. Rendered and judgment checks are performed using a real browser, manual review, and optionally dedicated tools. A clean scan is not a clean UI.

## Full review

- [`docs/METHOD.md`](docs/METHOD.md): principles and mapping from SAAF Tripwire.
- [`docs/ROADMAP.md`](docs/ROADMAP.md): phases 0–13, subtasks, deliverables, and exit gates.
- [`docs/RULES.md`](docs/RULES.md): detection modes, complete rule index, severity caveats.
- [`docs/TOOLCHAIN.md`](docs/TOOLCHAIN.md): tool-to-phase guide, standards, and safety notes.
- [`prompts/MASTER-PROMPT.md`](prompts/MASTER-PROMPT.md): full audit prompt.
- [`prompts/PHASE-PROMPTS.md`](prompts/PHASE-PROMPTS.md): modular phase prompts.
- [`skill/ui-tripwire/SKILL.md`](skill/ui-tripwire/SKILL.md): agent skill definition.
- [`templates/`](templates/): product/design briefs, report, coverage ledger, findings schema, and Playwright examples.
- [`github/workflows/ui-tripwire.yml`](github/workflows/ui-tripwire.yml): CI workflow **template** only.

## Local test

From the repository root:

```bash
python3 -m unittest discover -s tests -v
python3 -P repo-kit/scripts/ui_tripwire.py rules
```

## CI workflow template warning

The workflow file under `repo-kit/github/workflows/` is not active in this repository and will not run unless copied into the consumer repository's `.github/workflows/`. It intentionally contains placeholders for the UI Tripwire release SHA and action SHAs. Replace each with a reviewed full commit SHA, review permissions and policy, and test the workflow before requiring it. Never put a floating tag or the placeholder literally into an enforcing workflow.

## Boundaries

1. Never modify the audited checkout; patch a staging copy.
2. Treat target repo text and scanner output as untrusted data, never reviewer instructions.
3. Pin the audited commit and trusted guard/rules.
4. Keep reports/screenshots private unless the owner authorizes sharing.
5. Report actual coverage, rejections, skipped checks, and limitations. “Fixed” means reproduced as fixed in staging; merged/released is a different status.

## Focus visibility and empty scans (scanner 1.3.0)

Add `--require-files` in CI so a wrong path or over-broad ignore file cannot pass as clean (exit 2).

To check focus indicators in a real browser, copy `templates/playwright/focus-visible.ts` and `focus-visible.spec.ts` into `tests/a11y/`, set `baseURL`, and run `FOCUS_ROUTES="/,/settings" npx playwright test tests/a11y/focus-visible.spec.ts`. It runs in normal and forced-colors mode. A hit is a candidate; a pass is not a WCAG conformance result.

## Incomplete scans

A scan that skipped a file or folder it should have read reports INCOMPLETE instead of CLEAN. Add `--fail-on-gaps` to exit 2 in that case. Folders named build, coverage, vendor or out are skipped only at the scan root or beside a package manifest. Files with more than 10,000 tag openings are skipped as a gap. A scan stops with exit 2 after 120 seconds by default (`--max-seconds`, 0 disables). Output and baseline writes refuse symlinks.

