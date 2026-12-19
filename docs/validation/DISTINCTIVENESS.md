# Distinctiveness measure (proposed)

**Status:** PROPOSAL, 2026-12-19. Not approved, not preregistered and not piloted. No result in this repository measures distinctiveness yet.

## Why this exists

The rule catalogue and the Verdict widget use the phrase "sea of sameness". Until this document, that phrase had no defined measure. The static sameness rules (`UT-SAM1` to `UT-SAM10` and others) are prompts for a reviewer. They are not a measure. This document proposes one measure that a small team can run, and states what it can and cannot show.

## Construct

**Distinctiveness** is how reliably people can attribute a product's interface to that product rather than to a generic template, when the logo and product name are hidden.

It is not:

- beauty, usability or business value;
- a test of whether a design was made by AI;
- a judgement that default patterns are always wrong;
- proof that replacing a default creates a new style. Replacing one fashion for another is a known risk (hypothesis H6 in the review).

## Primary measure: blinded real-pick test

The proposed test is the "lookalike test" named in `UT-SAM9` and the Verdict widget, written as a fixed protocol.

- **Unit:** one build (pinned commit) and one judge.
- **Stimuli:** capture each build in the same browser and viewport. Use the first viewport and one core-task screen at 1440×900 and at 390×844, light theme. Crop browser chrome. Cover the logo, wordmark and product name with neutral blocks of equal size. Record the commit, browser version and capture script with the images.
- **Comparison set:** six images in total: the target build, four products from the same category, and one generic default build made from a plain "modern SaaS landing page" prompt with no brand direction. Choose the four products before looking at the target's details. Keep the same comparison set for every judge and every build in one run.
- **Procedure:** show the six images in a random order (record the seed). Each judge picks the image they think is the real product and gives a one-line reason. Judges do not discuss, and they do not know the rule author's hypothesis. Judges are told only that one image is the real product and five are not.
- **Primary endpoint:** correct-pick rate = correct picks / all judge trials. If every judge guesses blindly, the expected rate is 1/6 (about 0.167). Report the count, the denominator and a Wilson 95% interval for each build and pooled.
- **Secondary endpoints (descriptive only):** reason codes from the one-line reasons; per-axis reviewer ratings on the six Verdict axes (0–4), which are unvalidated reviewer opinions and are reported as such; no combined "distinctiveness score".

## Proposed sample sizes and threshold

These numbers are **project conventions**, not validated values. An independent methods reviewer must approve or replace them before any confirmatory run.

| Stage | Builds | Judges per build | Trials | Purpose |
| --- | --- | --- | --- | --- |
| Exploratory pilot | at least 3 | at least 3 | at least 54 | Check that the protocol works and that judges understand the task. |
| Confirmatory run | at least 10 | at least 5 | at least 50 per build; 500 in total | Estimate the rate with useful precision. |

Candidate threshold (unapproved): a build may be described as "reads as distinctive in this test" only when the pooled correct-pick rate is at least 0.50 and the lower bound of its 95% interval is above 1/6 (chance). A miss is reported as a miss. A small sample is reported as inconclusive, not as a pass.

## Limits and invalidation

- Small judge pools and a single screenshot per screen limit what any result means. Report every judge and trial, including exclusions and missing data.
- A result can change with the category, the comparison set, the viewport, the browser or the seen-before novelty of the designs. State all of them.
- Unmasked branding, an unblinded judge, a changed capture protocol or a comparison set picked after seeing the target's scores invalidates that run. Start a new run.
- Passing this test would show that the interface is attributable in one forced-choice task. It would not show usability, accessibility, quality or that the design is not AI-generated.

## How the rule catalogue uses it

- `UT-SAM1` (swap test), `UT-SAM9` (lookalike test) and the Verdict lookalike fields are structured prompts that follow this protocol. Their hit counts are not measurements.
- Rules tied to this construct carry `basis: author-judgment` and say so in `basis_note`. The generated `repo-kit/docs/RULES.md` shows the basis for every rule.
- Static rules such as purple gradients or default fonts stay `tool-heuristic`: a hit names a possible default, not a low distinctiveness result.

## Current state

No pilot has run. No judge has seen a stimulus set. Until a preregistered run is reported, distinctiveness remains **not tested**.
