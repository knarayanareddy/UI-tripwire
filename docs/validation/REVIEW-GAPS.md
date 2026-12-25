# Research-to-repo gap report

**Status:** DRAFT, 2026-12-25 UTC. **Scope:** the rule catalogue, scanner, handbook docs, templates, tests and CI workflows in this repository, compared with the six-part web research summary from 2026-12-22 (not stored in this repo). **Purpose:** rank concrete follow-up work and list what not to build.

This report records gaps only. It does not claim that any listed tool or standard is validated for UI Tripwire. Tool versions and upstream state change; re-check each source before adding a dependency or a CI gate.

**Update 2026-12-25:** G1–G8 are merged to `main`: G1–G4 in PR #5, G5 in PR #6, and G6–G8 in PRs #7–#9. G5 adds the standards mapping in `repo-kit/docs/METHOD.md` for WCAG 2.2, EN 301 549 V4.1.1 and V3.2.1, Revised Section 508, WCAG-EM 2.0 and VPAT/ACR, with limits; it does not claim compliance. Earlier detail: G1: the axe tag list now includes `wcag21a`, and the docs state the axe limits. G2: Playwright now has Chromium, Firefox and WebKit projects; Chromium stays in the required CI job, and a nightly advisory workflow runs all three browsers. G3: added focus and possible-trap checks at three viewports, 400% zoom and text-spacing reflow, forced-colors axe run, and a press-feedback candidate report in the kit template; overlay Escape, dragging, consistent help, redundant entry and accessible authentication remain manual checks. G4: findings schema v3 adds `selector`, `evidenceQuote`, `basis`, `method` and `ruleVersion`; scanner JSON and SARIF now include `basis` and `detect`; the coverage template has a Not evaluated table. G1 also found and fixed one real defect: hero hit-list buttons failed axe `label-content-name-mismatch` (`wcag21a`). Browser checks now total 29 Chromium tests: 20 smoke, accessibility and resilience tests that also run on Firefox and WebKit, plus 9 focus-template tests that run on Chromium only. See the table and verification note below.

## 1. What the repository has today (verified)

| Area | Current state | Source |
| --- | --- | --- |
| Rule catalogue | 80 rules: 52 static, 10 rendered, 18 judgment. Basis: 22 accessibility standard, 7 published guidance, 40 tool heuristic, 11 author judgement. Severity: 2 P0, 15 P1, 33 P2, 30 P3. | `repo-kit/rules/ui-tripwire-rules.json` |
| Static scanner | Python standard-library CLI, no LLM, version 1.3.0. Runs the 52 static rules. Outputs text, JSON and SARIF. Supports `--only`, `--skip`, `--baseline`, `--write-baseline`, `--require-files`, `.uitripwireignore`. Includes scanner and rules versions in the report. Guard errors and malformed inputs exit 2. | `repo-kit/scripts/ui_tripwire.py` |
| Rendered checks | Catalogue defines 10 rendered rules (`UT-REN1` to `UT-REN9`, `UT-MOT7`), but the Python CLI does not run them. Playwright templates and the handbook tests cover some of them. | `repo-kit/docs/RULES.md`, `repo-kit/templates/playwright/` |
| Handbook browser tests | 29 Chromium tests: 5 smoke, 11 accessibility, 4 resilience and 9 focus-template tests. Firefox and WebKit run the first 20 and skip the 9 Chromium-only focus-template tests. axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` at 1440, 390 and 320 px. Keyboard, focus-obscured and target-size checks at three viewports. Forced colors, motion, print media emulation, dark-scheme palette check, long-string injection, focus visibility and a touch menu check. No dark theme, no RTL locale and no offline/API failure test on the static handbook. No Lighthouse. | `playwright.config.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/app-smoke.spec.ts`, `tests/e2e/resilience.spec.ts`, `tests/e2e/focus-template.spec.ts`, `docs/validation/SITE-A11Y.md` |
| Kit browser templates | `a11y.spec.ts`: axe on light/dark and reduced/no-preference motion; 24 px targets reported as candidates (not failures); 25-tab visible-focus check; 320 px overflow; text spacing; forced colors; keyboard trap candidates; press feedback candidates. `focus-visible.spec.ts` with `focus-visible.ts`: tab through the page and compare focused and resting styles in normal and forced-colors mode; reads the focused element only and was verified on Chromium only. `screenshot-matrix.spec.ts`: 5 viewports × light/dark screenshots. `visual-regression.spec.ts` (optional `UT_VISUAL=1`): `toHaveScreenshot` baselines for stable pages, with baseline path, review flow and flake limits. `resilience.spec.ts` (optional env switches): RTL direction and long-string/pseudo-text injection, print media emulation, offline/500 route mocks. `aria-snapshot.spec.ts` (optional): landmark and form ARIA snapshots. No hosted visual service. | `repo-kit/templates/playwright/`, `repo-kit/docs/TOOLCHAIN.md` |
| Findings format | Schema v3: adds optional `selector`, `evidenceQuote`, `basis`, `method` (`static`, `rendered`, `judgment`, `probabilistic`) and `ruleVersion`, plus `inconclusive` and `not-tested` status values. Scanner JSON and SARIF include `basis` and `detect`. | `repo-kit/templates/findings.schema.json` |
| CI | 10 jobs: scanner on Python 3.9–3.13 (Ubuntu 24.04), app on Node 22/24, e2e on Node 22/24, e2e-cross-browser on Node 22. PR runs once per PR; pushes run on `main` only. | `.github/workflows/ci.yml`, `README.md` |
| Consumer CI template | Static SARIF scan job with `--require-files`, plus a rendered-a11y job that only runs if `tests/a11y/*` exists. Placeholder SHAs remain. Not active in this repo. | `repo-kit/github/workflows/ui-tripwire.yml` |
| Claims and limits | Clear non-claims for WCAG conformance, distinctiveness and scores. Preregistration, claims and distinctiveness protocol are drafts. | `docs/validation/CLAIMS.md`, `DISTINCTIVENESS.md`, `PREREGISTRATION.md` |

## 2. Prioritized gaps and follow-up changes

Priority means user value and risk of a false claim, not effort. Effort is rough: S (< half a day), M (1–2 days), L (more).

### P1 — fix soon (claim accuracy and core coverage)

#### G1. axe tag list is incomplete and WCAG 2.2 coverage is easy to overstate
- **Gap:** tests use `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`. The list omits `wcag21a`. axe-core's rule list has one WCAG 2.2 AA rule (`target-size`, for 2.5.8), and that rule is disabled by default. The repo already has its own Playwright 24 px target-size test, so it does not depend on axe for 2.5.8. The docs should say this plainly. [R1][R2][R3]
- **Change:** add `wcag21a` to `WCAG_TAGS` in `tests/e2e/a11y.spec.ts` and `repo-kit/templates/playwright/a11y.spec.ts`. Add one sentence to `SITE-A11Y.md` and `RULES.md`: axe checks a subset of WCAG 2.2; the one 2.2 AA rule is off by default; target size is checked by a separate custom test; `incomplete` results need human review. Do not enable best-practice rules as a gate.
- **Effort:** S. **Risk:** low.

#### G2. Only Chromium is tested
- **Gap:** `playwright.config.ts` has one `chromium` project. CI installs Chromium only. The roadmap requires WebKit at least once (Phase 7), and the research recommends Firefox and WebKit coverage. [R4]
- **Change:** add `firefox` and `webkit` projects for a small smoke and axe subset, first as a separate non-required workflow or nightly job. Keep the required PR gate on Chromium until flake is measured. Install all three browsers in that job only.
- **Effort:** M. **Risk:** medium (flaky visual or font differences).

#### G3. Key rendered and WCAG 2.2 checks exist only as manual prompts
- **Gap:** `UT-REN3` (keyboard trap), `UT-REN4` (focus obscured), `UT-REN5` (320 px / 400% zoom), `UT-REN8` (text resize and spacing) and `UT-MOT7` (press feedback) are catalogue rules, but no shipped test runs them. The handbook's keyboard test walks 40 tabs on one viewport; the kit template walks 25 tabs with no viewport loop. There are no tests for WCAG 2.2 criteria 2.5.7 (dragging), 3.2.6 (consistent help), 3.3.7 (redundant entry) or 3.3.8 (accessible authentication, beyond static `UT-A11-6`). Research flags all six new 2.2 criteria as manual/human checks. [R5]
- **Change:** add template tests for: keyboard trap and Escape from overlays; focus-obscured at all viewports; 400% zoom via 320 px viewport plus text-only zoom; WCAG 1.4.12 text-spacing CSS injection; forced-colors emulation (`forcedColors: active`); `:active` transform check for `UT-MOT7`. Add manual checklist steps for 2.5.7, 3.2.6, 3.3.7 and 3.3.8 to the relevant roadmap phases (6.6 and 6.7 already list them; link them to rule IDs and the coverage ledger). Do not auto-fail on anything a browser cannot decide.
- **Effort:** M. **Risk:** medium.

#### G4. Findings do not carry the evidence fields the research requires
- **Gap:** research calls for every finding to carry a selector or locator, quoted evidence, rule basis and a confidence class, with deterministic and probabilistic findings kept separate and a "Not Evaluated" ledger. Before the fix, schema v2 had `evidence`, `trace`, `likelihood`, `confidence`, `claimRung`, but no selector, no rule basis, no method class and no explicit not-evaluated list. Scanner JSON findings also omit `basis` and `detect`. [R6]
- **Change:** add optional fields to the findings schema (v3, backwards compatible): `selector`, `evidenceQuote`, `basis`, `method` (`static`, `rendered`, `judgment`, `probabilistic`), `ruleVersion`. Add `basis` and `detect` to scanner JSON and SARIF rule properties. Add a `notEvaluated` array to the coverage template. Update `MASTER-PROMPT.md` output contract to require these fields. Do not remove v2 fields.
- **Effort:** S–M. **Risk:** low.

### P2 — next (useful coverage and honest limits)

#### G5. Accessibility standards mapping is WCAG-only
- **Gap:** rule refs name WCAG criteria, but the repo has no mapping to EN 301 549, Revised Section 508, the European Accessibility Act, or VPAT/ACR editions. `TOOLCHAIN.md` cites WCAG-EM 2.0 as a Group Note, but the method does not use its scope/sample/report structure to bound claims. [R7][R8]
- **Change:** add a table in `repo-kit/docs/TOOLCHAIN.md` or `METHOD.md`: which standards map to which WCAG 2.2 criteria, and the limits (this is not a conformance audit). State that WCAG-EM 2.0 is a W3C Group Note, not a certification scheme, and that a formal audit needs a qualified evaluator. Do not add a VPAT generator.
- **Effort:** S. **Risk:** low (wording must stay a mapping, not a compliance claim).
- **Status 2026-12-25:** merged to `main` in PR #6 (`61240d3`) on 2026-12-24. Added the standards mapping in `repo-kit/docs/METHOD.md` for WCAG 2.2, EN 301 549 V4.1.1 and V3.2.1, Revised Section 508, WCAG-EM 2.0 and VPAT/ACR, with checks and limits for the WCAG 2.2 criteria added since 2.1. It states that the mapping is not a compliance claim and that a formal evaluation needs a qualified evaluator and a WCAG-EM-scoped sample. The Section 508 row distinguishes the E205.2/E205.3 electronic-content scope from the E205.4 WCAG 2.0 Level A and AA requirement, including non-web documents. No VPAT generator was added.

#### G6. Rendered coverage is narrow: states, themes, input modes and content stress
- **Gap:** the handbook tests cover one route (the single-page handbook), light theme, Chromium and default text. The kit has Playwright templates for screenshots but not tests for: dark/forced-colors/reduced-motion in the handbook; print styles; offline and error states; RTL or pseudo-locales; long strings and text expansion; ARIA snapshots. Research lists these as rendered QA gaps. [R4][R9]
- **Change:** extend the kit template with optional tests and env switches for RTL/long-string injection, text-spacing overrides, print media emulation, and offline/500 route mocks. Add an ARIA snapshot example for key landmarks and forms. Add `emulateMedia` checks for the handbook's own light/dark support (it has no dark theme; keep that explicit). Do not claim coverage for screens the user did not render.
- **Effort:** M. **Risk:** medium.
- **Status 2026-12-24:** merged to `main` in PR #7. The handbook now has `tests/e2e/resilience.spec.ts` for print media emulation, an emulated dark-scheme palette check (the handbook has no dark theme), long-string injection at 320 and 1440 px, and touch menu opening and closing. The new long-string test found a real defect: the page widened by 1229 px at 320 px with a 96-character token; `body` now has `overflow-wrap: anywhere` in `src/index.css`. The kit now has `resilience.spec.ts` (optional switches `UT_RTL`, `UT_LONG_TEXT`, `UT_PRINT`, `UT_OFFLINE`, `UT_API_GLOB`, `UT_OFFLINE_MODE`) and `aria-snapshot.spec.ts` (`UT_ARIA_SNAPSHOTS`). Limits: RTL is direction only, long text is DOM injection, print is media emulation (no paper size, page breaks or PDF), offline is simulated request failure (no service worker or real network loss), and ARIA snapshots record one state. The handbook remains English/LTR with no dark theme and no offline/API state. Do not claim coverage for screens not rendered.

#### G7. Static-side companion linters are named but not provided
- **Gap:** `ROADMAP.md` and `TOOLCHAIN.md` name `eslint-plugin-jsx-a11y`, Stylelint, `html-validate`, Tailwind ESLint plugins and i18n/FormatJS lint, but `repo-kit/templates/` has no config snippets, and the repo itself uses none. The roadmap also includes install commands for third-party skills that may change. [R10]
- **Change:** add optional, commented config examples under `repo-kit/templates/lint/` (flat ESLint config with `jsx-a11y`, Stylelint token rule for raw hex and `!important`, `html-validate` preset). Record for each tool: purpose, static-only limit, and "not a WCAG conformance result". Re-check each upstream package and skill command before documenting it as tested.
- **Effort:** S–M. **Risk:** low.
- **Status 2026-12-24:** merged to `main` in PR #8. Added optional examples under `repo-kit/templates/lint/`: `eslint.config.mjs` (ESLint 9 flat config with `eslint-plugin-jsx-a11y` and browser globals), `stylelint.config.mjs` (plain CSS; `color-no-hex`, `declaration-no-important`; SCSS needs `postcss-scss`), `htmlvalidate.config.mjs` (`html-validate:recommended`), and a README with install/run commands and limits. The templates are not installed or run by this repo's CI. Tried on 2026-12-23 in a temporary folder with one intentional violation each; the expected rules fired (ESLint `jsx-a11y/alt-text`, Stylelint `color-no-hex` and `declaration-no-important`, html-validate `wcag/h37`). ESLint 9 was used because `eslint-plugin-jsx-a11y` 6.10.2 peers allow ESLint 3-9 only; ESLint 10 was not tested with it. Every template and the README state that the checks are static-only and not a WCAG conformance result.

#### G8. No visual regression or baseline comparison in the kit
- **Gap:** `screenshot-matrix.spec.ts` captures images only. Research recommends Playwright `toHaveScreenshot` and warns that hosted visual services need approval. [R4]
- **Change:** add an optional `visual-regression.spec.ts` template using `toHaveScreenshot` on stable pages, with notes on font/OS flake, baseline path and review flow. Do not add Chromatic, Argos or another external service without approval.
- **Effort:** S. **Risk:** medium (baseline flake if fonts differ in CI).
- **Status 2026-12-24:** merged to `main` in PR #9. Added `repo-kit/templates/playwright/visual-regression.spec.ts`, skipped unless `UT_VISUAL=1`. It uses `toHaveScreenshot` at 320 and 1440 px with light theme, reduced motion, disabled animations, hidden caret and configurable `UT_MAX_DIFF_PIXEL_RATIO` (default 0.01) and `UT_PIXEL_THRESHOLD` (default 0.2). The header and `TOOLCHAIN.md` explain the baseline folder and `snapshotPathTemplate`, the review flow (write with `--update-snapshots` in the same OS/browser/font stack as CI, review every PNG, commit only intended changes), and flake limits (fonts, antialiasing, browser/OS updates, dynamic data, animations). It is not a WCAG or usability audit and adds no hosted visual service or dependency to this repo. The template was tried in a temporary folder to confirm it writes a baseline and compares it; it was not run on a consumer project.

#### G9. History, parser validation and Storybook state coverage are not covered
- **Gap:** static rules cover React/HTML/CSS source, not server-rendered output. `html-validate` or Nu HTML Checker on built HTML is in the roadmap but absent from the kit. The research notes that Storybook's Vitest addon replaces the old test-runner and that component state coverage contracts (Primer, Carbon, Polaris) model required states. The kit has no state-coverage template beyond `COVERAGE.md`. [R10][R11]
- **Change:** add a small "built HTML validation" step to roadmap Phase 3 and an example command in `TOOLCHAIN.md`. Add a `templates/STATES.md` matrix (component × state: default, hover, focus, active, disabled, loading, empty, error) for design-system reviews. Do not add Storybook as a dependency of this repo.
- **Effort:** S. **Risk:** low.

#### G10. UX, content, legal and readability checks are thin
- **Gap:** the catalogue has copy and sameness rules (`UT-CPY1`–`UT-CPY6`) and state rules (`UT-ST1`–`UT-ST4`), but no rules or prompts for dark patterns (consent, subscription cancellation, confirm-shaming), readability or plain-language thresholds, form UX thresholds, onboarding and cognitive load, or i18n/RTL. Research cites FTC dark-pattern guidance and consumer rules. [R12][R13]
- **Change:** add a small set of judgment/published-guidance rules with `basis: published-guidance`, capped at P2 or lower unless a WCAG criterion applies, covering: subscription cancellation parity (click-to-cancel), consent equal-prominence, destructive confirm/undo (already `UT-ST3`), and readability. Add roadmap steps for plain language and i18n/RTL and cite the source for each. Keep the wording descriptive: "dark-pattern risk, needs human review", not "illegal". Do not claim legal compliance.
- **Effort:** M. **Risk:** medium (legal wording and rule proliferation).

#### G11. Design tokens and design-system validation are only regex hints
- **Gap:** research covers DTCG 2025.10 (a Design Tokens Community Group Final Report, not a W3C Recommendation), token validation/linting, Stylelint and Tailwind lint. The repo has `UT-COL6`, `UT-COL7`, `UT-SYS1`–`UT-SYS3` regex hints only. [R14]
- **Change:** add a short note in `TOOLCHAIN.md` explaining DTCG's status and where token files can be linted. Keep token validation optional and advisory. Do not build a token parser into the Python scanner.
- **Effort:** S. **Risk:** low.

#### G12. AI-review and agent workflow guidance lacks a probabilistic boundary
- **Gap:** the method already says judgment rules are not auto-fails, but there is no explicit method class for "probabilistic" agent findings, no adversarial second-pass requirement more concrete than Phase 10, and no prompt-eval or benchmark guidance. Research recommends deterministic vs probabilistic separation, locator plus quoted evidence, a Not Evaluated ledger, an adversarial second pass and human triage; most 2026 LLM review projects are immature reference designs. [R6]
- **Change:** add one section to `METHOD.md` and `MASTER-PROMPT.md`: agent findings are probabilistic, need human triage, must quote evidence and name the locator, and must never be a hard CI gate. Reference Phase 10 as the adversarial pass. Do not add an LLM call, an eval harness or an MCP server in this repo for now.
- **Effort:** S. **Risk:** low.

### P3 — later (only if validation or adoption needs it)

#### G13. Second accessibility engine and cross-checking
- **Gap:** axe is the only automated engine. Research suggests a second engine (IBM Equal Access or Pa11y) to reduce blind spots. [R15]
- **Change:** document a manual cross-check step in Phase 6. If an automated second engine is added later, run it as a non-required advisory job and record disagreements. Do not replace axe or add a second failing gate now.
- **Effort:** M. **Risk:** medium (conflicting noise).

#### G14. Lighthouse CI and performance budgets
- **Gap:** `UT-REN6` and roadmap Phase 7 describe Lighthouse CI and Core Web Vitals, but no workflow or test runs it. INP is a field metric; lab runs cannot measure it. [R16]
- **Change:** add an optional Lighthouse CI example for the consumer kit, clearly labelled lab-only (LCP/CLS/TBT proxy; INP needs field data). Prefer a separate advisory job; do not add it as a required gate for this small handbook.
- **Effort:** S. **Risk:** low.

#### G15. Real assistive-technology and device checks
- **Gap:** no screen-reader or real-device checks. `SITE-A11Y.md` states this honestly; the roadmap lists manual screen-reader steps. Research says real screen-reader and device checks belong in a manual or nightly process, not PR gates. [R4][R17]
- **Change:** add a short manual AT checklist to the report template (NVDA + Firefox, VoiceOver + Safari, TalkBack) and record results in the coverage ledger. Do not automate screen readers in CI.
- **Effort:** S. **Risk:** low.

#### G16. PR wording conflict (resolved)
- **Status 2026-12-25:** resolved. PR #3 and PR #4 are merged; `TEST-MODE-RESULTS.md` and `README.md` both say CI runs on pull requests and on pushes to `main` only, matching `.github/workflows/ci.yml`.

## 3. What not to build

| Do not build | Why |
| --- | --- |
| A WCAG conformance score, certificate or "passes WCAG 2.2 AA" badge from scan or axe results | axe checks a subset; human evaluation and scope are required. The repo's non-claims already forbid this. [R1][R18] |
| A hard CI gate on judgment, taste or probabilistic agent findings | Taste rules use author judgement and must not fail builds. Agent findings are probabilistic. [R6] |
| A single "overall UI score" treated as a quality measure | The score is triage only; the preregistration and claims drafts say so. |
| More static regex rules without a fixture, a basis label, a severity cap and a clear limit | Existing rules already have 40 tool-heuristic entries; weak rules add noise and dilute precision. |
| An AI-generated detector or a general LLM review product | No validated measure exists here; distinctiveness is untested. |
| A real screen-reader or device farm in the PR gate | High flake and cost; keep it manual or nightly. [R4] |
| Dead, stale or paid-only tools: `webhint`, `stylelint-a11y`, BackstopJS, Lost Pixel, Deque paid tiers | Unmaintained, archived or paid; pick maintained alternatives or none. |
| External visual services (Chromatic, Argos) or any new account/service without explicit approval | Outward-facing dependency and cost; the user must approve first. |
| An MCP server, eval harness or hosted backend for this repo | Not needed for the static kit; the Validation Lab stays local-only. |
| Legal-compliance guarantees for dark patterns | FTC/DSA/CMA/EDPB rules apply by context and jurisdiction; report risks, not legal verdicts. [R12][R13] |
| WCAG 3.0 conformance claims | WCAG 3.0 is still a draft. [R19] |

## 4. Suggested order of work

1. G1–G8 are merged to `main`; keep the self-scan and parity checks green.
2. Next: G9 and G12, then G10 and G11.
3. G13–G14 only after validation demand or a real audit need. G15 is a manual checklist. G16 is resolved.

## 5. Sources

- [R1] axe-core rule descriptions (WCAG 2.2 AA section, `target-size` disabled by default): https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
- [R2] axe-core `target-size` rule definition (`enabled: false`): https://github.com/dequelabs/axe-core/blob/v4.14.0/lib/rules/target-size.json
- [R3] WCAG 2.2, Target Size (Minimum) 2.5.8: https://www.w3.org/TR/WCAG22/#target-size-minimum
- [R4] Playwright accessibility testing and browser projects: https://playwright.dev/docs/accessibility-testing and https://playwright.dev/docs/test-projects
- [R5] WCAG 2.2 new criteria, Understanding docs: https://www.w3.org/WAI/WCAG22/Understanding/
- [R6] Findings schema and agent workflow limits: `repo-kit/templates/findings.schema.json`, `repo-kit/prompts/MASTER-PROMPT.md`, `docs/validation/CLAIMS.md` (local files)
- [R7] WCAG-EM 2.0: https://www.w3.org/TR/wcag-em-2/
- [R8] EN 301 549 and Revised Section 508: https://www.etsi.org/deliver/etsi_en/301500_301599/301549/ and https://www.access-board.gov/ict/
- [R9] Playwright emulation (media, color scheme, forced colors): https://playwright.dev/docs/emulation
- [R10] Tool docs: https://github.com/jsx-eslint/eslint-plugin-jsx-a11y, https://stylelint.io/, https://html-validate.org/
- [R11] Storybook Vitest addon: https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
- [R12] FTC, "Bringing Dark Patterns to Light" (2022): https://www.ftc.gov/reports/bringing-dark-patterns-light
- [R13] FTC click-to-cancel rule announcement (2024): https://www.ftc.gov/news-events/news/press-releases/2024/10/federal-trade-commission-announces-final-click-cancel-rule-making-it-easier-consumers-end-recurring
- [R14] DTCG Format Module 2025.10 (Final Community Group Report, 2025-10-28): https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/
- [R15] IBM Equal Access Accessibility Checker: https://github.com/IBMa/equal-access and PA11Y: https://pa11y.org/
- [R16] Lighthouse CI and web.dev vitals: https://github.com/GoogleChrome/lighthouse-ci and https://web.dev/articles/vitals
- [R17] WAI-ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/
- [R18] WCAG 2.2 Quick Reference: https://www.w3.org/WAI/WCAG22/quickref/
- [R19] WCAG 3.0 draft: https://www.w3.org/TR/wcag-3.0/

## 6. Verification note

This report was checked against the repository on 2026-12-25 UTC at `main` commit `bd98e27`. Rule counts come from the JSON catalogue; test counts and tags come from `tests/e2e/` and `repo-kit/templates/playwright/`; CI jobs come from `.github/workflows/ci.yml`. On branch `upgrade/ui-tripwire-1.4.0`, `npm test` passed locally with 48 Python scanner and security tests, a 30-file kit archive (311295 bytes), 52 rule fixtures, 17 Validation Lab checks and 117 parity inputs; typecheck and build passed; Playwright Chromium passed 29 tests; the self-scan had 5 P3 candidates and no P0–P2. Nightly cross-browser runs on GitHub passed, and the required PR CI includes a small Firefox and WebKit smoke and axe subset. External tool claims are cited above and were not re-verified by running those tools in this pass.
