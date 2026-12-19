# Governance (draft)

**Status:** DRAFT, 2026-12-19. The roles below are defined but not filled. Until they are filled and recorded with dates, UI Tripwire is an open-source project with no independent validation or research approval.

## Roles

| Role | Duty | Current holder |
|---|---|---|
| Maintainer / protocol owner | Accepts changes, freezes protocol versions, signs the preregistration | **Unfilled** (repository owner acts as provisional maintainer) |
| Independent methods reviewer | Reviews thresholds, estimands, analysis and feasibility before freeze | **Unfilled** |
| Independent corpus and key custodian | Holds the hold-out split and seeded-defect answer key; not a rule author or reviewer | **Unfilled** |
| Reviewers | Blind independent ratings under the frozen protocol | **Unfilled** |
| Security reviewer | Tests any shared research deployment before real data | **Unfilled** |

The same person must not hold two independent roles in the same study (for example, rule author and independent reviewer).

## Decisions

- **Code and docs:** normal pull request review by the maintainer. CI must pass.
- **Rule ids and severities:** rule ids are stable. Severity changes need a reason that cites the severity guide.
- **Protocol changes:** the protocol owner and independent methods reviewer approve and date them. Changes after freeze are recorded as deviations.
- **License:** MIT (see `LICENSE`). The owner may change this before external adoption.
- **Security reports:** do not open a public issue with exploit details. Contact the maintainer through the repository profile until a `SECURITY.md` exists.

## Honest limits

Adding this file does not make the project validated. Validation needs named independent people, a frozen protocol, a permission-cleared corpus and a time-stamped preregistration.
