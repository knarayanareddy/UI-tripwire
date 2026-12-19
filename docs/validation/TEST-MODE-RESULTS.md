# Validation Lab prototype smoke results

**Run date:** 2026-12-14 UTC. **Purpose:** verify the local-only UI harness works; this is not evidence validating the UI Tripwire method.

## Prototype under test

The refinement pathway was imported from Drive `refining-ui-ux-review-roadmap.zip` (file ID supplied by the project owner) into the existing Vite handbook as a separate **Validation lab** section. It contains 11 phases (V0–V10), 43 steps and 112 sub-steps. It does not replace the handbook's 14-phase audit roadmap.

## Checks performed

- `npm run typecheck` — passed.
- `npm test` — passed: Python scanner tests plus the portable-kit archive check (21 files, about 229 kB). Counts and sizes are at the run date and must be rerun after changes.
- `npm run build` — passed; single-file artifact 789.63 kB (254.17 kB gzip) at this run.
- Playwright against local production preview, Chromium 158.0.8127.0: selected a synthetic text artifact, calculated a SHA-256 digest in-browser without uploading it, attached evidence metadata, verified `done` is blocked without passing evidence, verified reason-gated out-of-scope status, reloaded and confirmed both dispositions and the evidence digest persisted. No page errors.
- axe-core WCAG 2.2 AA tags scoped to `#validation-lab`: zero automated violations at 320/390/1440 CSS px with V0 and an evidence form open. There was one incomplete/manual-check item at 320/390px. This is a component-scoped automated check, not a full-page accessibility audit or conformance claim.
- The Validation Lab section measured 280/280px, 350/350px and 1040/1040px scroll/client width at viewports 320/390/1440px respectively. The previously documented full-handbook overflow findings remain out of scope for this setup and have not been fixed by it.

## What this does not establish

No build corpus was populated, no thresholds were approved/frozen, no hold-out was opened, and no confirmatory data were collected. No independent reviewer identities or user participants were involved. The whole source app from Drive was not deployed: its unauthenticated Postgres write APIs were deliberately not exposed. This test mode stores editable metadata in one browser only. See `TEST-MODE-SECURITY.md` and the DRAFT status in `PREREGISTRATION.md`.
