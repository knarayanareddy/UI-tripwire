# Validation Lab prototype smoke results

**Run date:** 2026-12-14 UTC for the original prototype smoke test. **Updated:** 2026-12-23 UTC for current test counts, build size and CI details. **Purpose:** verify the local-only UI harness works; this is not evidence validating the UI Tripwire method.

## Prototype under test

The refinement pathway was imported from Drive `refining-ui-ux-review-roadmap.zip` (file ID supplied by the project owner) into the existing Vite handbook as a separate **Validation lab** section. It contains 11 phases (V0–V10), 43 steps and 112 sub-steps. It does not replace the handbook's 14-phase audit roadmap.

## Checks performed

- `npm run typecheck` — passed.
- `npm test` — passed: 31 Python scanner and security tests, the portable-kit archive check (21 files, 258155 bytes), rule fixture checks (50 rules) and Validation Lab logic tests (17 checks). Counts and sizes are at the run date and must be rerun after changes.
- `npm run build` — passed; single-file artifact 902.71 kB (280.05 kB gzip) at this run.
- `npm run test:e2e` — passed: 12 Playwright tests (5 smoke and 7 own-site accessibility checks) on Chromium 161.0.8219.4. Results and limits are in `SITE-A11Y.md`.
- Original prototype smoke test (2026-12-14 UTC, Chromium 158.0.8127.0) against the local production preview: selected a synthetic text artifact, calculated a SHA-256 digest in-browser without uploading it, attached evidence metadata, verified `done` is blocked without passing evidence, verified reason-gated out-of-scope status, reloaded and confirmed both dispositions and the evidence digest persisted. No page errors.
- axe-core WCAG 2.2 AA tags scoped to `#validation-lab`: zero automated violations at 320/390/1440 CSS px with V0 and an evidence form open. There was one incomplete/manual-check item at 320/390px. This is a component-scoped automated check, not a full-page accessibility audit or conformance claim.
- The Validation Lab section measured 280/280px, 350/350px and 1040/1040px scroll/client width at viewports 320/390/1440px respectively. The full-handbook overflow findings were fixed on 2026-12-19; see `SITE-A11Y.md`.

## Current CI

As of 2026-12-23 UTC, `.github/workflows/ci.yml` runs on every pull request and on pushes to `main` with three jobs:

- `scanner`: Python 3.9, 3.10, 3.11, 3.12 and 3.13 on Ubuntu 24.04; runs the Python scanner and security tests.
- `app`: Node 22 and 24; runs the kit packaging test, rule fixture tests, Validation Lab tests, typecheck and build.
- `e2e`: Node 22 and 24; installs Chromium and system libraries, then runs the Playwright smoke and accessibility tests.

The workflow pins `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1), `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7.2.0) and `actions/setup-python@6d4fd22b20465ccc0f7354476588e8df7c9ca0e0` (v7.1.0). All three actions run on Node 24.

The latest run on `main` at commit `bd0c147` was [run 50813179129](https://github.com/knarayanareddy/UI-tripwire/actions/runs/50813179129), completed on 2026-12-21 UTC. All 9 jobs passed, the log had no Node 20 action warning, and the jobs had 0 annotations. Branch protection on `main` requires a pull request, all 9 GitHub Actions checks, linear history and conversation resolution. Admins are bound by these rules.

## What this does not establish

No build corpus was populated, no thresholds were approved/frozen, no hold-out was opened, and no confirmatory data were collected. No independent reviewer identities or user participants were involved. The whole source app from Drive was not deployed: its unauthenticated Postgres write APIs were deliberately not exposed. This test mode stores editable metadata in one browser only. See `TEST-MODE-SECURITY.md` and the DRAFT status in `PREREGISTRATION.md`.
