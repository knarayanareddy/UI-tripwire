# Validation pathway reconciliation (draft)

**Status:** DRAFT, 2026-12-19. Needs owner approval before it is treated as canonical. No study progress is claimed here.

## Problem

Three different things used similar labels:

- **Severities** use `P0`–`P3` in the handbook and the rule catalogue.
- **Handbook review phases** use Phase 0–13 in `docs/ROADMAP.md` and the interactive roadmap.
- **Refinement pathway** uses `V0`–`V10` in `docs/validation/` and the Validation lab.
- An earlier proposal used `P0`–`P12` for validation phases. That label is **withdrawn** because it collides with severity `P0`–`P3`.

## Decision

| Namespace | Use | Status |
|---|---|---|
| `P0`–`P3` | Severity only (Blocking, Major, Minor, Polish) | In use |
| `Phase 0`–`Phase 13` | Handbook review roadmap only | In use |
| `V0`–`V10` | Legacy refinement pathway imported from the Drive prototype | Implemented in the Validation lab only |
| `RP-00`–`RP-15` | Proposed validation and governance phases | Proposal only; not implemented |

Rules:

1. A validation phase must never be called `P0`–`P12`. Use `RP-xx` for proposed phases, or `Vn` for the legacy pathway.
2. **V progress does not equal P progress.** The Validation lab tracks `V0`–`V10` only. It does not report progress on the handbook roadmap or on `RP-xx` phases.
3. Do not combine `V` progress and `RP` progress into one percentage.
4. The `V0`–`V10` data model stays separate from any future `RP` model. A migration needs its own versioned schema and must not overwrite `ui-tripwire-validation-lab-v1`.
5. Severity `P1` means a WCAG 2.2 AA failure or a broken core state, flow or viewport. Taste and identity rules cap at `P2`.

## Current state (honest)

- `V0`–`V10` exist in the handbook as a single-browser prototype. They are not validated.
- `RP-00` to `RP-15` are a proposal in the review. None are implemented.
- This decision needs the protocol owner and an independent methods reviewer to approve it and record the date and commit here.

## Approval

- Protocol owner and date: **TBD**
- Independent methods reviewer and date: **TBD**
- Canonical version and commit: **TBD**
