# UI Tripwire validation — preregistration draft

**Status: NOT FROZEN — DO NOT USE THE HOLD-OUT SET OR CALL RESULTS CONFIRMATORY.**

**Draft revised 2026-12-19:** the earlier per-rule minima (≥30 positive hits, ≥30 negatives and ≥30 seeded instances for every rule) were infeasible across 52 static rules and conflicted with the pathway's V5.2 rule (≥15 seeded defects per build across ≥10 builds). They are replaced by corpus-level minima below. Per-rule results are still reported wherever a denominator exists. This revision is a draft and needs methods-reviewer approval.

This is a concrete starting proposal for V0, not an approved preregistration or a claim that the toolkit is validated. The numeric gates below are **project conventions**, not externally established standards. The methods owner and an independent reviewer must approve/revise them, then commit a frozen version before any hold-out results are collected or examined. If thresholds change after exploratory data, label the work exploratory and start a new hold-out run.

## 1. Question and scope

Can pinned UI Tripwire release versions produce candidate review findings with useful, measurable accuracy and repeatability across a varied, permission-cleared sample of web builds? Does following those findings improve specified user outcomes? The final question is a separate T3 study and is not answered by the pilot.

Target corpus: at least 10 frozen builds spanning at least four product profiles, three stacks, and three provenance classes, including human-designed, AI-generated, known-accessible and deliberately inaccessible controls. These are **coverage minima only**, not a power analysis or evidence of representativeness. The exact population, sampling frame, inclusion/exclusion rules, build list, snapshot hashes, licence/permission basis and dev/hold-out split must be recorded before review. No third-party production system may be actively tested without permission.

The development set may be used to refine rules. The hold-out set and its seeded-defect answer key must remain inaccessible to rule authors and reviewers until the candidate release and analysis plan are frozen. Prefer an independent custodian for the key.

## 2. Frozen instrument

Record immutable identifiers/hashes for the method, 80-rule catalogue, scanner, prompts, templates, browser harness, test corpus, analysis scripts and this protocol. A change to a rule, threshold, prompt, fixture or analysis after freeze is a protocol deviation; preserve the original analysis and start a new version/hold-out run as appropriate. Record environment, OS, browser/version, viewport, build commit, tool version, operator and UTC timestamps.

## 3. Measures and candidate gates

Every metric is reported per rule where meaningful, with numerator, denominator, missingness and a confidence interval; do not report a percentage alone. **Candidate gates below need approval before freeze.**

| Tier / measure | Proposed pilot gate (project convention) | If gate is missed or evidence is insufficient |
|---|---|---|
| T1 static-rule precision | ≥0.80 on the pooled hold-out set of adjudicated candidate hits, with corpus minima of ≥150 adjudicated positive hits and ≥150 adjudicated negative opportunities across the rules tested. Report counts and intervals per rule; apply a per-rule precision gate only where that rule has at least 10 positive hits and 10 negative opportunities. | Below threshold: tighten/rewrite, relabel advisory, split or remove. Insufficient denominator: inconclusive for that rule; do not pool unlike rules to pass a gate. |
| T1 seeded-defect recall | ≥0.80 across the hidden hold-out mutation set, with corpus minima that match V5.2: ≥15 distinct seeded defects per build across ≥10 builds (≥150 seeded defects in total). Report recall by rule with counts; apply a per-rule recall gate only where that rule has at least 10 seeded instances. | Misses are reported by defect type; below gate: tighten/rewrite or demote. Insufficient instances: inconclusive for that rule. |
| T1 rendered-check repeatability | At least 10 repeats per fixture/browser condition; ≤5% result-flip rate per check, with at least one known pass and one known fail fixture. | Above gate: mark flaky/advisory, investigate, or remove from gating. |
| T2 reviewer agreement | At least 3 independent reviewers on the same blinded items; per-rule raw agreement ≥0.80 and Cohen/Fleiss κ or Krippendorff α point estimate ≥0.60. Report bootstrap 95% intervals and prevalence; no variation/undefined statistic is inconclusive, not a pass. | Below gate: clarify rubric, retrain only if training is pre-specified, retest on new items; otherwise advisory. |
| T2 severity agreement | Weighted κ/α reported with raw agreement; severity thresholds must be selected and frozen before hold-out. | No severity claim until the scale and threshold are approved. |
| T3 user outcomes | No confirmatory pass threshold is proposed. Start with a formative, consented pilot on at least two builds; report task completion, time, errors, assistance, participant-reported ease, observed barriers and negative cases descriptively. | A small formative sample cannot validate generalized user benefit. Design a separately powered study before making that claim. |

**Important calibration caveat:** These minima may be impractical, correlated, or insufficiently powered. Before freeze, an independent methods reviewer must assess feasibility, dependence/clustering by build/rule, interval method, multiplicity, and sample-size/power. If the proposed per-rule minima are not feasible, revise the estimand and claim rather than quietly lowering denominators after seeing results. No combined “overall score” substitutes for per-rule results.

## 4. Reviewer independence and blinding

Use at least three named reviewers with declared expertise and conflicts. Reviewers must not be the rule author, corpus selector, mutation-key custodian, or have access to seeded defect labels/other raters’ decisions before submission. At least one reviewer should be independent of the project team. Record identity through an approved study account or an external signed roster; a typed display name is not identity verification. Rotate or disclose authorship conflicts. Preserve each reviewer’s original rating; adjudication creates a separate record and never overwrites raw ratings.

## 5. Evidence and ground truth

For every check record: sub-step/rule ID, build and commit, route/state/viewport, tool and version, command/config, raw output, artifact path and SHA-256, reviewer identity, timestamp, result (pass/fail/inconclusive), limitations, and whether the check was automated, rendered, judgment-based or user-research. A digest detects later byte changes only when the digest is independently anchored; it does not authenticate authorship, truth, or independence.

Ground truth combines a hidden mutation manifest held by a non-reviewer with independent expert adjudication of natural issues. Record agreement before adjudication, adjudication rationale and unresolved disagreements. Seeded defects are not a complete model of natural product defects; report both separately.

## 6. Analysis and deterministic disposition

- Precision = adjudicated true-positive findings / all adjudicated positive findings.
- Recall = detected seeded/adjudicated defects / all seeded/adjudicated defects in scope. Report seeded and natural-issue recall separately.
- Repeatability = result flips / repeated fixture-condition executions.
- Reviewer agreement: report raw agreement, prevalence, and the pre-selected multi-rater statistic and interval. Do not use agreement as truth or quality by itself.
- T3 measures and analysis are descriptive until a separate design, sample-size rationale and decision threshold are approved.
- Per-rule result categories: **meets candidate gate**, **misses candidate gate**, **inconclusive**, or **not tested**. No N/A/out-of-scope disposition can be used to hide a failed or missing result.
- Pooled T1 gates use the declared corpus minima. Per-rule gates apply only where the stated denominator exists; do not claim a per-rule pass on fewer instances.
- Threshold miss: apply the table above. Maximum two development refinement rounds. A changed rule is retested on fresh hold-out material; never reuse a revealed hold-out to claim confirmation.

## 7. Stopping and deviations

Stop confirmatory scoring after the pre-specified frozen corpus is complete, or at the pre-approved maximum budget/date; no optional stopping based on interim pass rates. Log missing builds, unblinding, tool failures, exclusions, protocol changes and departures before analysis. A material deviation downgrades affected results to exploratory and requires a new protocol version for confirmation.

## 8. Approval and freeze checklist

Before collecting confirmatory evidence, fill and sign all fields below, then commit this file and its companion `CLAIMS.md`:

- Protocol version and Git commit/tag: **TBD**
- Study owner and dated approval: **TBD**
- Independent methods reviewer and dated approval: **TBD**
- Independent corpus/key custodian: **TBD**
- Final estimand, population and exact inclusion/exclusion criteria: **TBD**
- Final numeric thresholds and source or “project convention” rationale: **TBD**
- Sample-size/power/interval and multiplicity plan: **TBD**
- Frozen dev/hold-out build IDs and hashes (answer key access-controlled): **TBD**
- Reviewer roster, independence/conflict plan and blinding procedure: **TBD**
- Consent, privacy, retention, compensation and data-access plan for user research: **TBD**
- Data handling/retention and incident contact: **TBD**
- Analysis script hash, stopping date/budget and deviation log location: **TBD**

**Freeze rule:** until every required field is complete and independently approved, status remains draft. A local browser “freeze” control or timestamp is only a prototype workflow and does not constitute a trusted preregistration. For a public preregistration, use a suitable time-stamped registry/repository release before data collection and cite its persistent identifier here.
