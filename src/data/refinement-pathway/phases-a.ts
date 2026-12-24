import { step, type Phase } from "./types";

export const PHASES_A: Phase[] = [
  {
    id: "V0",
    title: "Define the claim before testing it",
    goal: "Decide exactly what “validated” will mean, and fix the pass thresholds before any data exists.",
    gate: "A committed claim, a dated pre-registration and a versioning policy exist. Nothing is validated yet.",
    steps: [
      step(
        "V0.1",
        "Write the validity claim",
        "A tool can only be validated against a claim. “Reviews UI well” can’t fail, so it can’t be validated.",
        [5],
        [
          [
            "Draft CLAIMS.md: the intended use, the intended users, the product profiles covered and the outputs the kit produces.",
            "CLAIMS.md at a pinned commit SHA.",
            "Names at least one intended use and at least three explicit non-claims (not WCAG certification, not a usability guarantee, not a taste verdict).",
          ],
          [
            "Split the claim into three tiers: T1 the scanner detects a pattern, T2 independent reviewers reach the same finding, T3 acting on findings improves user outcomes.",
            "Claim table: one row per rule class with the tier it will be tested at.",
            "Every rule class has a tier. No class is described above the tier it is actually tested at.",
          ],
          [
            "Write a threats-to-validity register: author is the only rater, narrow corpus, model drift, tool-version drift, reviewers who know the answer, survivorship in chosen builds.",
            "docs/validation/THREATS.md.",
            "Each threat has a mitigation, or an accepted-risk note with a named owner.",
          ],
        ],
      ),
      step(
        "V0.2",
        "Pre-register success thresholds",
        "Thresholds chosen after seeing results can be tuned to pass. Committing them first prevents that.",
        [5],
        [
          [
            "Set numeric thresholds per tier before collecting data, e.g. static-rule precision, judgment-rule inter-rater agreement, seeded-defect recall, user-failure prediction. Label each threshold as ‘project convention’ or cite its source.",
            "docs/validation/PREREGISTRATION.md committed before the first study artifact.",
            "Commit timestamp precedes the earliest evidence timestamp in the study. Every threshold is a number.",
          ],
          [
            "Define the consequence of missing a threshold: tighten, demote to advisory, split, or remove the rule.",
            "Decision table in docs/validation/PREREGISTRATION.md.",
            "Each outcome is deterministic. No ‘we’ll decide later’.",
          ],
          [
            "Fix the stopping rule: maximum rounds, minimum corpus size, and what counts as a protocol deviation.",
            "Stopping rule section.",
            "Max rounds and minimum n are stated, and deviations must be logged.",
          ],
        ],
      ),
      step(
        "V0.3",
        "Version and freeze",
        "If the rules change mid-study, earlier evidence no longer describes the current kit.",
        [5],
        [
          [
            "Give the method, rule catalogue, scanner, prompts and templates their own semantic versions, and print all four in every report header.",
            "VERSION files plus a generated report header.",
            "A sample report shows all four versions.",
          ],
          [
            "Make rule IDs immutable. Removal needs a deprecation entry and a CHANGELOG line.",
            "CI test that diffs rule IDs against the last release.",
            "Renaming or deleting an ID without a deprecation entry fails CI.",
          ],
          [
            "Tag a validation-candidate release and list which later changes invalidate which evidence.",
            "Git tag plus an invalidation table.",
            "The tag exists and the table maps change types to affected evidence.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V1",
    title: "Make progress evidence-linked",
    goal: "A step can only be ‘done’ because something checkable says so, and a parent can never claim more than its children.",
    gate: "The handbook and ledger cannot show done without evidence, and parent state is derived. A linter enforces both.",
    steps: [
      step(
        "V1.1",
        "Status model: the sub-step is the only writable unit",
        "Today a phase has a prose exit gate. A tick on a step says nothing about its sub-steps.",
        [1],
        [
          [
            "Replace the single checkbox with six states: not_started, in_progress, blocked, done, not_applicable, out_of_scope. Only sub-steps are writable.",
            "Type definition plus a UI screenshot.",
            "No UI path or API sets a parent or phase state.",
          ],
          [
            "Derive step and phase state from sub-steps. ‘Complete’ requires every sub-step to be terminal. Show ‘complete with N exclusions’ separately from ‘complete’.",
            "Unit tests with fixtures: all done, 9 of 10 done, one blocked, one N/A, empty.",
            "The 9-of-10 fixture yields in_progress. The one-N/A fixture yields ‘complete with exclusions’.",
          ],
          [
            "Show counts, not just a percentage: ‘7 evidenced · 2 N/A · 1 blocked’. A percentage may only be labelled ‘evidenced’.",
            "UI screenshot plus a snapshot test.",
            "No ‘% complete’ figure appears without its breakdown.",
          ],
        ],
      ),
      step(
        "V1.2",
        "Evidence record schema",
        "‘I checked’ is not evidence. A record needs to say what, where, how, by whom and on which build.",
        [1],
        [
          [
            "Define the fields: sub-step id, kind, artifact reference with SHA-256 or an immutable URL, target commit SHA, tool and version, environment (browser, viewport, OS), reviewer, timestamp, result (pass/fail/inconclusive), limitations.",
            "evidence.schema.json.",
            "The schema accepts 5 real examples and rejects 5 malformed ones.",
          ],
          [
            "Store artifacts under .ui-tripwire/evidence/ in the review copy and reference them by path plus hash.",
            "Directory layout in the report template.",
            "Recomputing the hash of every referenced file matches the recorded value.",
          ],
          [
            "Record both that the check was run (command log) and what it returned (output). One does not stand in for the other.",
            "Example evidence with a log and an output file.",
            "Both artifacts exist for every automated check.",
          ],
        ],
      ),
      step(
        "V1.3",
        "Transition rules",
        "Rules in code stop the checklist from drifting into wishful thinking.",
        [1, 4],
        [
          [
            "done requires at least one passing evidence record for the current target commit.",
            "Linter test cases.",
            "Done with no evidence, or with failing or inconclusive evidence only, is rejected.",
          ],
          [
            "not_applicable, out_of_scope and blocked require a reason. Exclusions also need an approver and revisit trigger. Blocked needs an owner and an unblock condition.",
            "Linter test cases.",
            "Any missing field is rejected.",
          ],
          [
            "Staleness: when the target commit or the rule version changes, dependent evidence is flagged stale and its sub-steps need re-checking.",
            "Simulated commit bump in a fixture.",
            "A done sub-step flips to ‘needs re-check’ after the bump.",
          ],
          [
            "Judgment sub-steps need evidence from the minimum number of reviewers declared in the rule contract.",
            "Linter test case with one reviewer on a two-reviewer rule.",
            "Single-reviewer evidence is rejected for a two-reviewer rule.",
          ],
        ],
      ),
      step(
        "V1.4",
        "Tooling and CI",
        "A rule nobody enforces is a suggestion.",
        [1],
        [
          [
            "Add a verify-progress command to the CLI using the same 0/1/2 exit convention as the scanner.",
            "Command help text and test run output.",
            "Exit 1 on any violation, exit 2 on a malformed ledger.",
          ],
          [
            "Convert the handbook checklist into the status-plus-evidence model, with JSON export and import.",
            "Handbook build and a recorded export/import round trip.",
            "Export, wipe and import restores identical state, including evidence.",
          ],
          [
            "Run verify-progress in CI on report pull requests.",
            "CI log from a pass and a deliberate failure.",
            "A PR with done-without-evidence fails the check.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V2",
    title: "Give every rule an explicit contract",
    goal: "For each rule: what evidence, what passes, what fails, when it does not apply, how many reviewers, and what it may gate.",
    gate: "All 80 rules validate against rule schema v3, and judgment and rendered rules have been applied by someone who did not write them.",
    steps: [
      step(
        "V2.1",
        "Rule schema v3",
        "The catalogue today has a how-to-check for each of the 28 non-static rules, but not what a pass looks like.",
        [2],
        [
          [
            "Add fields: basis (accessibility-standard, published-guidance, tool-heuristic, author-judgment), basis_note, wcag_sc[], applies_when, not_applicable_when, evidence_required[], pass_criteria, fail_criteria, inconclusive_criteria, min_reviewers, calibration_examples, severity_rationale, ci_gate.",
            "rule.schema.json plus the migrated catalogue.",
            "All 80 rules validate.",
          ],
          [
            "Add a CI test that fails on any rule missing a required field. Static rules get a confirmation-protocol template.",
            "CI log.",
            "Deleting a field from one rule fails CI.",
          ],
          [
            "Keep tool names as provenance only. Every rule states its basis and basis_note; tool-heuristic rules say they are prompts, not evidence.",
            "Catalogue diff.",
            "No rule claims validity by naming another tool.",
          ],
        ],
      ),
      step(
        "V2.2",
        "Write and test the 28 non-static contracts",
        "Judgment and rendered rules are where reviewers diverge. The proposed contracts are on the Rules page.",
        [2],
        [
          [
            "Adopt or revise the 18 judgment-rule contracts (evidence, pass, fail, inconclusive, N/A, reviewers).",
            "Merged catalogue entries.",
            "Each has all fields and numeric thresholds flagged as convention or sourced.",
          ],
          [
            "Adopt or revise the 10 rendered-rule contracts with WCAG success-criterion mapping and known blind spots.",
            "Merged catalogue entries.",
            "Each rendered rule names the SC it informs and what it cannot see.",
          ],
          [
            "A second person applies each contract to two builds, without help, and records every point of ambiguity.",
            "Ambiguity log per rule.",
            "Every logged ambiguity is resolved in the text or accepted as open.",
          ],
        ],
      ),
      step(
        "V2.3",
        "Align severity with how well the rule is grounded",
        "A taste-sensitive judgment shouldn’t share a severity band with a keyboard trap.",
        [2, 3],
        [
          [
            "Cap severity: taste and heuristic rules at P2 and never CI-gating. Reserve P0/P1 for observed task blocks or applicable normative failures. Review UT-SAM1, UT-SAM9 and UT-REN6.",
            "Severity rationale field plus a diff.",
            "No rule with basis=taste has ci_gate=true or severity above P2.",
          ],
          [
            "Resolve internal contradictions: UT-REN2’s 44px mobile flag against the roadmap’s warning about 44px, and UT-TYP5’s ‘ratio below 1.2 fails’ against its ‘1.25+’ fix text.",
            "Catalogue diff and an issue link.",
            "Rule text, roadmap and WCAG mapping agree with each other.",
          ],
          [
            "Every numeric threshold either cites a source or is labelled ‘project convention’ and scheduled for calibration on the corpus.",
            "Threshold register.",
            "No unlabelled number remains.",
          ],
        ],
      ),
      step(
        "V2.4",
        "Calibration anchors",
        "Reviewers need shared reference points. Written criteria alone drift.",
        [2, 5],
        [
          [
            "For each judgment rule, assemble three anchors from builds that are not in the corpus: a clear pass, a clear fail and a borderline case, each with an adjudicated rationale.",
            "anchors/ directory with screenshots and rationales.",
            "48 anchors exist (16 rules × 3), each signed off by two people.",
          ],
          [
            "Make anchor classification a reviewer qualification step.",
            "Anchor quiz results.",
            "Reviewers who miss more than the pre-registered number are retrained or excluded, and this is logged.",
          ],
        ],
      ),
      step(
        "V2.5",
        "Static-rule confirmation and taxonomy",
        "A regex hit is a candidate. The protocol for turning it into a finding must be written down per rule.",
        [2],
        [
          [
            "For each of the 52 static rules, list the known false-positive contexts and the confirm-in-browser step. The measured precision field is filled in V6.",
            "Per-rule confirmation protocol.",
            "All 52 rules have one, with a placeholder for measured precision.",
          ],
          [
            "Fix the taxonomy: the UT-A11-* prefix contains non-accessibility rules (dead links, native dialogs, viewport meta). IDs stay immutable, so make `category` authoritative and document the prefix as legacy.",
            "Docs note plus catalogue lint.",
            "Filtering by category returns exactly the accessibility rules.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V3",
    title: "Treat automation as signal, not conformance",
    goal: "Every automated result is reported with its scope, version and blind spots, and nothing reads as a guarantee.",
    gate: "Reports, CLI output, handbook and prompts contain no unqualified claim. A language linter enforces it.",
    steps: [
      step(
        "V3.1",
        "Language audit",
        "Honest caveats in the README are undone if the report headline says CLEAN.",
        [3],
        [
          [
            "Search README, handbook, templates, prompts, skill and CLI output for pass, clean, compliant, accessible, score, certified, validated. Classify each hit as signal or claim.",
            "Grep log plus a decision per hit.",
            "Zero unqualified claims remain.",
          ],
          [
            "Rename verdicts. For example CLEAN becomes NO BLOCKING FINDINGS IN REVIEWED SCOPE. CLI footers say ‘automated signals only’.",
            "Before/after output.",
            "The verdict strings contain the words ‘reviewed scope’.",
          ],
          [
            "Add a claim ladder to every report: automated signal, manual check, expert evaluation, observed with users, formal conformance evaluation. Each finding and each ‘pass’ states its rung.",
            "Report template section.",
            "Every row in a sample report has a rung.",
          ],
        ],
      ),
      step(
        "V3.2",
        "Triage score",
        "The 100 − 10×P0 − 5×P1 … formula is uncalibrated, and a single number is read as a grade.",
        [3],
        [
          [
            "Decide: remove the score, or demote it. If kept, show it below the severity counts, never in a headline or CI gate, and label it ‘uncalibrated’.",
            "Template diff.",
            "The score cannot gate CI and always appears with counts.",
          ],
          [
            "After V7/V8, test whether the score ranks corpus builds like the expert panel and like user outcomes (rank correlation with a confidence interval). Delete it if it doesn’t.",
            "Analysis notebook.",
            "The result is published whether or not the score survives.",
          ],
        ],
      ),
      step(
        "V3.3",
        "Automated accessibility handling",
        "axe can only automatically test a subset of success criteria, and its ‘no violations’ result is not a pass.",
        [3],
        [
          [
            "Pin the axe-core version and the tag set. Report WCAG-tagged violations separately from best-practice ones.",
            "Config file and a sample report.",
            "The version and tags appear in each report. Best-practice items are not counted as WCAG failures.",
          ],
          [
            "Triage ‘incomplete’ (needs review) results. Never drop them silently.",
            "Triage table for each run.",
            "Every incomplete node is resolved, or listed as unresolved with a reason.",
          ],
          [
            "State automated coverage honestly: list which success criteria were tested automatically, manually, or not evaluated.",
            "SC coverage table in the report.",
            "Every WCAG 2.2 A/AA criterion in the review plan has one of the three labels.",
          ],
          [
            "Pair automated passes with the manual checks they don’t replace: keyboard, screen-reader on core flows, zoom/reflow, content meaning (alt text quality, link purpose).",
            "Manual-check evidence records.",
            "Each automated pass cited in the report has a linked manual check, or a stated limitation.",
          ],
        ],
      ),
      step(
        "V3.4",
        "Performance results",
        "Lab numbers describe a device and network, not your users.",
        [3],
        [
          [
            "Label every number lab or field. Record device, network, throttling, tool version and date.",
            "Run metadata.",
            "No bare ‘LCP 2.1s’ appears anywhere.",
          ],
          [
            "Set a performance budget per project in the review plan. Re-check current Core Web Vitals thresholds at review time. Note which metrics need real interaction (INP) and how you measured it.",
            "Budget and measurement method in REVIEW-PLAN.md.",
            "UT-REN6 results reference the project budget.",
          ],
          [
            "Never convert a performance figure into a user-outcome claim without user data.",
            "Report wording check.",
            "No sentence says users ‘will’ or ‘would’ bounce, convert or struggle from a lab number alone.",
          ],
        ],
      ),
      step(
        "V3.5",
        "Language linter",
        "A claim ladder that no one checks drifts.",
        [3],
        [
          [
            "Add a report-lint command that flags unqualified phrases (‘WCAG compliant’, ‘fully accessible’, ‘passes accessibility’, ‘good UX’) and requires a Limits section and a claim-ladder column.",
            "Lint fixtures: 5 bad reports, 5 good ones.",
            "All bad fixtures fail and all good fixtures pass.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V4",
    title: "Tailor the review to the product",
    goal: "No two products need the same roadmap. Record exactly what applies, what does not, and why.",
    gate: "A signed review plan generates the product’s own roadmap, and every excluded cell has a reason, an approver and a revisit trigger.",
    steps: [
      step(
        "V4.1",
        "Product profiles",
        "A docs site, a checkout flow and an internal admin tool have different risks.",
        [4],
        [
          [
            "Define profiles (brand/marketing, content/docs, SaaS app, e-commerce, internal tool, design system, mobile web, creative/portfolio). For each, mark every rule applicable, optional or not applicable, with a reason.",
            "Profile × rule matrix.",
            "All 80 rules have an entry for each profile.",
          ],
          [
            "Treat profiles as priority and applicability, not exemptions. Quality rules (contrast, focus, labels, reflow) apply to every profile.",
            "Profile docs.",
            "No quality rule is marked not applicable in any profile without an explicit condition.",
          ],
        ],
      ),
      step(
        "V4.2",
        "Review plan before scanning",
        "Scope decided after seeing findings is biased.",
        [4],
        [
          [
            "Create a REVIEW-PLAN template: product statement, profile, standards target (e.g. WCAG 2.2 AA), supported browsers/devices/AT, locales, risk ranking, time-box, reviewers.",
            "Template in repo-kit/templates.",
            "Fields are mandatory, with no placeholder text left in a completed plan.",
          ],
          [
            "Have the product owner confirm the plan. Log changes after sign-off.",
            "Signed plan and change log.",
            "The plan hash at report time matches the signed one, or each change is logged.",
          ],
          [
            "Generate the tailored roadmap from the plan: every phase and rule shown as applicable, not applicable or out of scope, with reasons.",
            "Generated checklist.",
            "No phase or rule is silently missing.",
          ],
        ],
      ),
      step(
        "V4.3",
        "Coverage statuses",
        "The ledger today has covered and out_of_scope. Blocked and not-applicable mean different things.",
        [4],
        [
          [
            "Extend the ledger: covered, not_applicable (the condition is false, cite it), out_of_scope (a decision, cite who), blocked (could not test, cite the blocker). not_tested is allowed in drafts only.",
            "Ledger schema and linter.",
            "A final ledger containing not_tested fails the lint.",
          ],
          [
            "Each non-covered cell records reason, approver, date and revisit trigger.",
            "Ledger rows.",
            "No non-covered cell is missing a field.",
          ],
          [
            "Report coverage as covered ÷ (all − not applicable), and list blocked cells beside the verdict.",
            "Report header.",
            "The headline shows the fraction and the blocked list.",
          ],
        ],
      ),
      step(
        "V4.4",
        "Sampling",
        "A large product can’t be exhaustively reviewed, so the sample must be defensible.",
        [4],
        [
          [
            "Document the sample using WCAG-EM 2.0 (W3C Group Note, 2026-07-23; covers websites and apps): core pages, each distinct template, key states, plus a random sample with its seed.",
            "Sample record.",
            "Every template is represented, or its omission is listed.",
          ],
          [
            "State the inference limit: findings on the sample don’t establish the absence of defects elsewhere.",
            "Report limits section.",
            "The sentence appears and names the unsampled templates.",
          ],
        ],
      ),
      step(
        "V4.5",
        "Intentional choices and waivers",
        "A deliberate design decision is different from a default nobody questioned. Neither excuses an accessibility failure.",
        [4],
        [
          [
            "Keep an intentional-decisions table in DESIGN.md: choice, reason, evidence (research or brand), owner. It may waive judgment rules about sameness.",
            "DESIGN.md section.",
            "Each waived judgment rule links to a decision row.",
          ],
          [
            "Quality rules can’t be waived by brand. They can only be formally risk-accepted with an owner and expiry.",
            "Waiver records.",
            "No waiver exists without an expiry date.",
          ],
          [
            "Lint for expired waivers and expired not_applicable/out_of_scope entries.",
            "Linter output.",
            "An expired entry fails the lint.",
          ],
        ],
      ),
    ],
  },
];
