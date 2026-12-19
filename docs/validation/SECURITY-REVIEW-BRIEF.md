# Independent security review brief (draft)

**Status:** DRAFT, 2026-12-19. An independent reviewer has **not** been named or engaged. This brief does not claim that a review happened.

## Why an outside look is needed

Contributors wrote both the scanner and its tests. The scanner reads files from repositories it does not trust. A review by someone independent of the project gives more confidence than self-tests alone.

## What to review

1. `repo-kit/scripts/ui_tripwire.py`: directory walk, ignore file, size and hit caps, regex matching, baseline and output writers (text, JSON, SARIF), exit codes and guard errors.
2. `repo-kit/rules/ui-tripwire-rules.json`: static patterns for slowdown (ReDoS), missed evasion and output injection.
3. `repo-kit/github/workflows/ui-tripwire.yml` and `repo-kit/templates/playwright/`: action pinning, permissions, untrusted input handling, script execution flags.
4. `src/lib/labLedger.ts` and `src/components/ValidationLab.tsx`: import validation, browser storage, prototype-safety, export content. This is a prototype, not a secure study store; check that it does not claim otherwise.
5. `docs/validation/TEST-MODE-SECURITY.md`, `THREATS.md` and `SECURITY.md`: do the stated limits match the code?

## How to run the checks

```bash
npm ci --ignore-scripts
npm test
python3 repo-kit/scripts/ui_tripwire.py scan . --fail-on P1
```

Python 3.9 or newer is needed. `-P` works only on Python 3.11 and newer.

## What self-tests already cover

- Symlinked files and directories, symlink loops and targets outside the root are skipped with a warning.
- Named pipes and other non-regular files are skipped without blocking. A non-regular scan target exits 2.
- The 1.5 MB size limit boundary, unreadable source files, undecodable UTF-8 and the 25-hit cap are reported as warnings.
- An unreadable or non-UTF-8 `.uitripwireignore` fails closed with exit 2.
- Control characters in scanned paths and content are escaped in terminal text output. JSON and SARIF stay valid JSON.
- Hostile long inputs run through every static regex under a time bound.

## Known open risks

- Python's `re` module has no execution timeout. A future rule with catastrophic backtracking could stall a scan on a crafted file. Current rules pass the hostile-input timing test, but a rule review is still needed.
- The browser scanner (`src/lib/engine.ts`) compiles and runs the same patterns in JavaScript, with no time or size bound. The CLI is the reference scanner. The page states when a rule fails to compile.
- The scanner runs `git rev-parse HEAD` on the target folder to record the commit. It does not execute target code.
- The Validation Lab stores editable data in `localStorage`. Its reviewer names, independence flags and timestamps are self-declared.
- Workflow templates contain placeholders and are not active in this repository. A consuming repository must pin reviewed SHAs before use.

## What counts as a finding

A reproducible input, a concrete effect (crash, hang, wrong exit code, path escape, output injection, bypassed guard, false security claim) and the affected commit. Style comments and missing features already listed as limits do not count.

## Record

- Reviewer name and affiliation: **TBD**
- Review date and commit: **TBD**
- Findings, fixes and residual risks: **TBD**
- Report location: **TBD**
