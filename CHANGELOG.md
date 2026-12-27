# Changelog

## Unreleased

- Hardened the scanner after a local red-team review: `--output` and `--write-baseline` refuse symlinks; files with more than 10,000 tag openings are skipped as a gap; scans stop after 120 seconds by default (`--max-seconds`); terminal text output escapes C1 and bidi control characters.

## 1.4.0

- Fixed: source folders named build, coverage, vendor or out were silently skipped.
- Fixed: scans that skipped content now report INCOMPLETE; new `--fail-on-gaps` flag, used by the CI template.
- UT-A11-1 now matches `outline-0` and `focus:outline-hidden`; UT-A11-3 reads Vue, Angular and Svelte click syntax; UT-A11-2 accepts Svelte `{alt}`.
- Upgrade: review new candidates and refresh your baseline. See docs/REVIEW-1.4.md.

## Unreleased

### Scanner 1.3.0 (see docs/REVIEW-1.3.md)

- UT-A11-1 no longer exempts `focus:outline-none`, `focus-visible:outline-none` or `:focus { outline: none }`. Projects may see new P1 candidates.
- UT-A11-1 rejects `transparent` shadow values (and `shadow-transparent`) as a focus replacement.
- UT-A11-4 reports icon-only buttons that wrap an inline `<svg>` with child elements, and exempts only a non-empty SVG `<title>`.
- Crashes and malformed baseline or rules files exit 2, not 1.
- New `--require-files` flag; the CI template passes it.
- New rendered template `templates/playwright/focus-visible.spec.ts` (normal and forced colors).

### Fixed

- Scanner 1.2.0: tag rules no longer stop at a `>` inside an attribute, arrow function or spaced comparison.
- Open-ended spans in static rules are bounded, removing quadratic scan time on unclosed tags.
- The handbook's paste-in scanner now applies `unless` per match, like the CLI. A parity test guards this.
- The self-scan has no P0-P2 candidates and CI enforces it.
- Vite 7.3.8 (dev-server advisory).

### Added after the ten-skill review

- Rules UT-TYP6, UT-CPY7, UT-REN9, UT-MOT8, UT-MOT9 (catalogue: 80 rules).
- `docs/SKILL-VETTING.md` and `docs/DECISIONS.md`, both shown in the handbook.

### Added

- Required pull request CI runs a small Firefox and WebKit subset (`npm run test:e2e:cross-browser`): the page-load smoke test and axe at desktop and mobile. The nightly `cross-browser` workflow still runs the full suite.
- Distinctiveness measure proposal (`docs/validation/DISTINCTIVENESS.md`): a blinded real-pick test, labelled proposed with no pilot data.
- Positive and negative fixture for each of the 50 static rules under `tests/fixtures/rules/`, checked by the Python scanner and the browser engine.
- Scanner security tests (`tests/test_scanner_security.py`): symlinks and loops, named pipes, non-regular targets, size-limit boundary, unreadable and non-UTF-8 ignore files, unreadable source files, hostile names and content, regex slowdown guard.
- `SECURITY.md` private reporting policy and `docs/validation/SECURITY-REVIEW-BRIEF.md` for an independent reviewer (not yet performed).
- Validation Lab logic tests (`tests/test-validation-lab.mjs`) for parsing, status derivation, stale commits, exclusions, storage keys, legacy v1 notice, export and round-trip import.
- Playwright smoke tests for the handbook (`tests/e2e/app-smoke.spec.ts`): page load, roadmap ticks, rule basis filters, Validation Lab evidence, export/import and storage recovery.
- Own-site accessibility checks (`tests/e2e/a11y.spec.ts`) with axe at 1440, 390 and 320 px, horizontal overflow, keyboard focus, reduced motion and 24 px target size. `npm run test:e2e` builds and serves a local preview. Results and limits are in `docs/validation/SITE-A11Y.md`.

### Changed

- Rule catalogue schema v3: `basis` is now `accessibility-standard`, `published-guidance`, `tool-heuristic` or `author-judgment`. Every rule has a `basis_note` that states the limit of its claim.
- Sameness judgment rules and `UT-TYP5` are labelled `author-judgment`, not tool heuristics. `UT-ST2` and `UT-ST3` are labelled `published-guidance`.
- The Rule catalogue UI shows the basis, filters by basis and marks tool heuristics as "heuristic only".
- The scanner skips symlinked directories and non-regular files with a warning, fails closed on an unreadable ignore file, and escapes control characters in terminal output.
- Validation Lab ledger logic moved to `src/lib/labLedger.ts`. Exclusion dates must be real calendar dates, so `2026-02-30` is rejected. Import rejects prototype-polluting entry keys.
- CI is split into three jobs: scanner and security tests on Python 3.9–3.13, app tests, typecheck and build on Node 22 and 24, and Playwright smoke and accessibility tests on Node 22 and 24. `actions/checkout`, `actions/setup-node` and `actions/setup-python` are pinned to current releases that run on Node 24.
- `package.json` test scripts are split into `test:scanner`, `test:kit`, `test:rules` and `test:lab`; `npm test` still runs all four.

### Fixed

- The handbook no longer overflows horizontally at 320 or 390 px: Roadmap step content and code blocks can shrink inside grids.
- The SAAF → UI Tripwire mapping table scroll area is keyboard focusable and has a region name.
- Score and code-block labels no longer put `aria-label` on plain `div` or `pre` elements.
- Checkboxes and the sidebar repository link meet the 24 px minimum target size.

## 1.0.0 — 2026-12-19

First versioned snapshot.

### Added

- Active CI workflow (`.github/workflows/ci.yml`): scanner tests, kit packaging test, typecheck and build.
- Validation docs: pathway reconciliation, threat register, governance, license and code owners.
- Rule contract note that `UT-A11-*` ids are historical and the `category` field is authoritative.
- Scanner coverage warnings, per-match `unless` evaluation and metadata in output.

### Changed

- Sameness rules `UT-SAM1` and `UT-SAM9` now default to P2, matching the severity guide.
- `UT-REN2`, `UT-REN6` and `UT-TYP5` text matches the thresholds and WCAG criteria it cites.
- Preregistration minima are corpus-level, aligned with V5.2, and marked for feasibility review.
- Findings schema adds likelihood, confidence, commit, tool version, evidence hash, reviewer and claim rung fields.
- Playwright a11y template collects axe `incomplete` results, reports target-size candidates without failing, and checks both motion settings.
- CI template uses `npm ci --ignore-scripts` and moves the test-presence check out of the job-level `if`.
- README states Python 3.9+ support and that `-P` needs Python 3.11+.

### Fixed

- Unknown `--only`/`--skip` rule ids exit 2 instead of scanning everything.
- `unless` is checked per match or per CSS block, so one exemption no longer hides all hits in a file.
- Scanner warns on skipped symlinks, unreadable or oversized files, invalid UTF-8 and the hit cap.
- WCAG mapping fixes for `UT-A11-6`, `UT-A11-10`, `UT-A11-11` and `UT-REN7`.
