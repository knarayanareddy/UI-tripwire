# UI Tripwire validity claim — draft for pilot

**State:** DRAFT, not preregistered. **Version:** 0.1.0-draft. **Date:** 2026-12-14 UTC, updated 2026-12-19 UTC.

## Intended-use claim

For the explicitly sampled web builds, browsers, routes, states and viewports in a frozen validation corpus, a pinned version of UI Tripwire can help a trained reviewer identify and document candidate UI/UX issues using its static rules, rendered checks and judgment prompts. Each candidate finding requires a reproducible observation and human disposition. Results apply only to the sampled surface and protocol.

## Claim tiers

| Tier | Claim under test | Required evidence |
|---|---|---|
| T1 — instrument performance | Static rules and rendered checks nominate candidates with measurable per-rule precision, seeded-defect recall and repeatability on a held-out corpus. | Frozen positive/negative fixtures, seeded defects, blinded adjudication, repeated browser runs and per-rule counts/intervals. |
| T2 — reviewer reproducibility | Independent reviewers applying the same versioned contracts reach sufficiently similar dispositions and severity ratings on the same sampled material. | Blinded independent ratings, agreement and prevalence statistics, adjudication records and reviewer conflict disclosures. |
| T3 — user outcomes | Acting on findings improves a pre-specified user outcome without unacceptable regressions. | Pre-registered comparative study, consented users, task measures, assistive-technology coverage where relevant, and analysis appropriate to the design. |

## Distinctiveness measure (proposed)

The phrase "sea of sameness" has no validated measure yet. `docs/validation/DISTINCTIVENESS.md` proposes one: a blinded real-pick test in which judges see the target build, four category competitors and a generic default build, with logos and names hidden. Correct-pick rate against chance (1/6) would be the primary result. The protocol, sample sizes and candidate threshold are unapproved project conventions with no pilot data. Static sameness rules and the Verdict axes are prompts and reviewer opinions, not this measure. No distinctiveness claim may be made until a preregistered run is reported.

## Explicit non-claims

This project does **not** claim that UI Tripwire:

1. certifies WCAG conformance or substitutes for a qualified accessibility audit;
2. guarantees usability, conversion, safety, satisfaction or business outcomes;
3. determines aesthetic quality or that a particular design is “AI-generated”;
4. finds every issue in a product or validates unsampled routes, states, content, browsers or devices;
5. makes a clean static scan, axe run, score or checklist equivalent to a clean or accessible UI;
6. is a general-purpose industry standard before independent multi-build and multi-reviewer validation.

## Scope and exclusions

The first pilot targets web frontends and the declared product profiles, stacks, browsers, routes, states and viewport matrix in `PREREGISTRATION.md`. Native apps, closed/authenticated products without permission, production systems without written permission, and unrepresented stacks are outside the pilot claim. Any scope change requires a new protocol version before collecting confirmatory data.

## Draft decision

The only possible initial outcome is **pilot evidence reported with limits**. No “validated standard” label may be used from the pilot alone. The protocol owner and an independent methods reviewer must approve and freeze the preregistration, corpus split, thresholds and analysis plan before hold-out labels/results are exposed.
