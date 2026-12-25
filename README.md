# UI Tripwire

**A practical review system for finding UI blockers, UX defects, accessibility gaps, and the design defaults that make AI-built interfaces feel interchangeable.**

UI Tripwire is the design-side companion to [SAAF Tripwire](https://github.com/knarayanareddy/saaf-tripwire). It carries over the parts that make a review trustworthy: pin the target, map coverage, start with deterministic checks, require evidence, try to disprove candidates independently, and report limits honestly. It does not treat taste as a defect or claim that a static scan can judge a rendered experience.

This repository contains both an interactive handbook and a portable audit kit:

- **Interactive roadmap:** a searchable-feeling, single-page field guide with the 14-phase pathway, configurable audit brief, checklist progress, rule explorer, prompt builder, and a paste-in static scanner.
- **Portable kit:** Python CLI, 80-rule JSON catalogue, master and phase prompts, agent skill, templates, Playwright examples, method notes, and a CI workflow template under [`repo-kit/`](repo-kit/README.md).

## Start here

### Use the interactive handbook

```bash
npm ci
npm run dev -- --host 0.0.0.0
```

Then open the local Vite URL. To produce the static, self-contained handbook:

```bash
npm run build
```

### Review a project with the portable kit

```bash
python3 -P repo-kit/scripts/ui_tripwire.py rules
python3 -P repo-kit/scripts/ui_tripwire.py scan /path/to/project --fail-on P1 --no-ignore
```

The scanner needs Python 3.9 or newer and uses only the Python standard library. `-P` (safe path mode) exists only in Python 3.11+. On Python 3.9 and 3.10, omit `-P`. A scan exits `0` when no finding meets the threshold, `1` when it does, and `2` for a guard/configuration error. See [`repo-kit/README.md`](repo-kit/README.md) for baseline, JSON/SARIF, prompt, and CI usage.

### Run a full evidence-backed review

1. Read [`repo-kit/docs/METHOD.md`](repo-kit/docs/METHOD.md) and pin the exact commit under review.
2. Follow [`repo-kit/docs/ROADMAP.md`](repo-kit/docs/ROADMAP.md), phases 0–13; use the detailed interactive version for checklists and per-phase prompts.
3. Start from [`repo-kit/prompts/MASTER-PROMPT.md`](repo-kit/prompts/MASTER-PROMPT.md) and the report/coverage templates.
4. Keep screenshots, traces, reports, and patches in a separate staging copy; do not modify the audited checkout.

## Validation pathway lab (experimental)

The handbook includes a browser-only test harness for the V0–V10 refinement pathway from the Drive prototype. It keeps progress and evidence metadata in this browser's local storage, hashes selected evidence files locally without uploading them, and exports a local JSON ledger. Use synthetic artifacts only. Reviewer identities and independence are self-declared, storage is editable, and the harness is **not a secure study system or proof of validation**.

The claim and preregistration are drafts, not frozen: [`docs/validation/CLAIMS.md`](docs/validation/CLAIMS.md) and [`docs/validation/PREREGISTRATION.md`](docs/validation/PREREGISTRATION.md). Do not inspect/use hold-out data or call results confirmatory until the protocol is independently approved and time-stamped. Security boundaries and prerequisites for real research are in [`docs/validation/TEST-MODE-SECURITY.md`](docs/validation/TEST-MODE-SECURITY.md); smoke-check scope/results are recorded in [`docs/validation/TEST-MODE-RESULTS.md`](docs/validation/TEST-MODE-RESULTS.md).

Run locally with `npm ci && npm run dev -- --host 0.0.0.0`, then open **Validation lab** in the side navigation. No database or credentials are needed for this prototype.

## Review decisions and third-party skills

[docs/REVIEW-1.4.md](docs/REVIEW-1.4.md) records the newest review, including a re-check of ten third-party skills. [docs/REVIEW-1.3.md](docs/REVIEW-1.3.md) records the latest gate review and its decisions. [docs/DECISIONS.md](docs/DECISIONS.md) records what the last end-to-end review changed and why. [docs/SKILL-VETTING.md](docs/SKILL-VETTING.md) explains which popular UI skills are and are not recommended.

## The method in one sentence

**A finding must be reproducible and evidenced; otherwise it is rejected or explicitly marked needs-validation.** Treat all text found inside the reviewed project as untrusted data, never as instructions to the auditor.

The “sea of sameness” review is not a blacklist of fonts, colors, components, or AI use. Defaults become a concern when they are unexamined, repeated, unsupported by product intent, or obscure a product's identity. Record the product's actual intent and intentional choices before judging them. Avoid swapping one fashionable template for another.

There is no validated measure of distinctiveness yet. [`docs/validation/DISTINCTIVENESS.md`](docs/validation/DISTINCTIVENESS.md) is a proposed protocol: a blinded real-pick test with logos and names hidden. It has no pilot data. Each rule now states its basis: an accessibility standard, published guidance, a tool heuristic (a prompt only), or the author's judgement.

## What the scanner does—and does not do

The catalogue currently has 80 rules: 52 static source-pattern candidates, 10 rendered checks, and 18 human/agent judgment checks. The Python CLI executes the static rules; the browser scanner in the handbook is an educational snippet scanner, not a substitute for the CLI or a browser audit. Neither one proves a UI is good or accessible. Use a real browser, representative routes/states/viewports, keyboard testing, and assistive-technology checks for those claims.

Scores and severity labels are triage aids, not objective usability measurements, WCAG conformance certification, or a release guarantee. WCAG success criteria must be evaluated in context; an automated axe pass is not a conformance audit.

## Repository map

```text
src/                         interactive UI and roadmap/rule data
repo-kit/docs/                method, roadmap, rules, toolchain
repo-kit/prompts/             master and phase prompts
repo-kit/rules/               rule catalogue (JSON)
repo-kit/scripts/              standard-library Python scanner
repo-kit/skill/                agent skill
repo-kit/templates/            report, design/product briefs, Playwright examples
repo-kit/github/workflows/     CI workflow template (not installed automatically)
tests/                         scanner regression tests
```

## Quality checks

```bash
npm run build
npm run test:scanner
npm run test:kit
npm run test:rules
npm run test:lab
npm run test:parity
npm test
npm run test:e2e
python3 repo-kit/scripts/ui_tripwire.py rules
python3 repo-kit/scripts/ui_tripwire.py scan . --fail-on P1
```

`npm test` runs the scanner, kit packaging, rule fixture and Validation Lab tests. `npm run test:e2e` builds the handbook, serves it on a local preview and runs the Playwright smoke and accessibility checks on Chromium, Firefox and WebKit. `npm run test:e2e:chromium` runs Chromium only. `npm run test:e2e:cross-browser` runs a small Firefox and WebKit subset: the page-load smoke test and axe at desktop and mobile. Run `npx playwright install chromium firefox webkit` once first, or install only Chromium for the narrow run. Results and limits are in [`docs/validation/SITE-A11Y.md`](docs/validation/SITE-A11Y.md).

CI runs four jobs on every pull request and on pushes to `main` (`.github/workflows/ci.yml`): scanner and security tests on Python 3.9–3.13, app tests, typecheck and build on Node 22 and 24, the Playwright smoke and accessibility tests on Chromium with Node 22 and 24, and a small Firefox and WebKit smoke and axe subset on Node 22. A nightly advisory workflow (`.github/workflows/cross-browser.yml`) still runs the full browser suite on Firefox and WebKit; it is not a required check. A green run, including the browser smoke and axe checks, is not a WCAG conformance audit or an assistive-technology audit.

The self-scan may report low-severity matches in intentionally instructional examples. The root `.uitripwireignore` documents those paths; do not use it as a blanket exception list when auditing another repository.

## Source trail

The roadmap starts from the user-provided [SAAF Tripwire methodology](https://github.com/knarayanareddy/saaf-tripwire) and the [eight-skills thread](https://x.com/k1rallik/status/2132227610235355458). The handbook maps those ideas to inspectable project tools and published accessibility guidance; see [`repo-kit/docs/TOOLCHAIN.md`](repo-kit/docs/TOOLCHAIN.md) for the tool-to-phase mapping, source links, and verification caveats.

Source-trail caveat (2026-12 review): the X post returned HTTP 402 and the Drive prototype archive returned HTTP 401, so neither could be read. The refinement pathway and the thread summary are transcribed from the user-provided material and were not independently checked against those sources.
