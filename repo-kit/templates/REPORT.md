# UI Tripwire report: {{PROJECT}}

| | |
| --- | --- |
| Repo | {{REPO_URL}} |
| Commit (pinned) | `{{COMMIT}}` |
| Date / auditor | {{DATE}} / {{AUDITOR}} |
| Viewports | 320 / 390 / 768 / 1024 / 1440 |
| Themes | light / dark / forced-colors |
| Tools run | ui_tripwire scan, axe-core, Lighthouse, Impeccable critique + audit + detect, web-design-guidelines |

## 1. Verdict

**Verdict:** BLOCKED | FIX FIRST | REVIEW | CLEAN (within tested scope)
**Triage score:** __ / 100 (`max(0, 100 - 10*P0 - 5*P1 - 2*P2 - 1*P3)`; not a validated UX metric)
**Nielsen heuristics:** __ / 40 (n/a: __ , renormalised: __ / __)
**Cognitive load failures:** __ / 8

| P0 Blocking | P1 Major | P2 Minor | P3 Polish | Rejected candidates | Needs validation |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 0 |

One paragraph: what is the single most important thing about this UI?

## 2. Coverage ledger

Every unit ends `covered` (owning check + one-line result) or `out_of_scope` (named reason). There is no third status.

| Surface | Viewport | State | Lens | Status | Owning check / reason |
| --- | --- | --- | --- | --- | --- |
| / | 390 | default | a11y | covered | axe: 0 serious; keyboard pass OK |
| /checkout | 1440 | error | ux | out_of_scope | needs payment sandbox credentials |

## 3. Sameness profile

| Axis | Score 0-4 (4 = distinctive) | Evidence (screenshot / selector) | Rule |
| --- | --- | --- | --- |
| Colour | | | UT-COL* |
| Type | | | UT-TYP* |
| Layout | | | UT-LAY*, UT-SAM2/4/5 |
| Imagery | | | UT-SAM6/8 |
| Copy | | | UT-CPY*, UT-SAM10 |
| Motion | | | UT-MOT* |

Swap test: pass / fail / inconclusive / not_tested. Blur test: pass / fail / inconclusive / not_tested. Lookalike test (3 judges, N correct picks): __. Second-order defaults present: __.

## 4. Findings

### F-01 [P1] <short title>
- **Rule:** UT-XXX  **Route:** /path  **Viewport/theme/state:** 390 / light / error
- **Basis / Method:** accessibility-standard / rendered (or static, judgment, probabilistic)
- **Selector / Locator:** CSS selector, locator or source path:line
- **Evidence:** screenshot `.ui-tripwire/shots/...png`, computed style or axe node
- **Evidence quote:** short quoted text or measured value
- **Trace:** user action -> element -> observed result (file:line if known)
- **Likelihood / Impact / Confidence:** high / blocks sign-up / high (reasons)
- **Claim rung:** observed | inferred | unverified  **Status:** confirmed | rejected | inconclusive | not-tested
- **Disproof attempt:** what was tried to kill it; why it survived
- **Variants:** found in N other places (list)

| Before | After | Why |
| --- | --- | --- |
| `outline-none` on `<button>` | `focus-visible:ring-2 ring-offset-2` | Keyboard focus must be visible (WCAG 2.4.7) |

## 5. Rejected candidates

| Candidate | Rejected because (evidence) |
| --- | --- |

## 6. Needs validation

| Candidate | What is missing to confirm it |
| --- | --- |

## 7. Improvement plan

**Design direction (in words):** purpose, tone, differentiation, the one memorable thing.
**Anti-references:** what this must not look like.
**Tokens:** 4-6 named colours, type roles, radius scale, motion rules.
**Order of work:** P0 -> a11y P1 -> states -> identity -> polish.

## 8. Fix proof (staging)

| Finding | Before evidence | After evidence | Re-tested at (viewports/themes/states) |
| --- | --- | --- | --- |

"Fixed" means demonstrated in staging, not merged. Report remediation progress separately.

## 9. Honest limits

What was not covered, what tools were unavailable, time-box notes, anything provisional. Link the "Not evaluated" table in `coverage.md` here. Probabilistic agent findings need human triage and are never a pass/fail gate.
