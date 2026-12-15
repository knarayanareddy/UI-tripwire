import { step, type Phase } from "./types";

export const PHASES_B: Phase[] = [
  {
    id: "V5",
    title: "Build the validation corpus",
    goal: "Assemble a varied, frozen set of builds with ground truth, so results can’t be explained by one lucky or narrow sample.",
    gate: "At least 10 pinned builds across profiles, stacks and provenance, with seeded and adjudicated ground truth, and a hold-out set nobody has tuned against.",
    steps: [
      step(
        "V5.1",
        "Select builds",
        "A method validated on one kind of site is validated for that kind of site.",
        [5],
        [
          [
            "Choose at least 10 builds: unedited AI output from 3 or more generators, AI output with a strong brief, human-designed brand-led work, a mature design-system product, a known-accessible exemplar, a deliberately inaccessible demo (for example the W3C WAI ‘Before and After Demonstration’), and your own projects.",
            "corpus.csv: name, URL or commit, profile, stack, provenance, licence/permission.",
            "At least 4 profiles, at least 3 stacks and at least 3 provenance types are represented.",
          ],
          [
            "Include negative controls: distinctive, high-quality builds that should not trigger sameness or accessibility findings.",
            "Control builds flagged in corpus.csv.",
            "At least 2 controls exist, chosen by someone other than the kit author.",
          ],
        ],
      ),
      step(
        "V5.2",
        "Ground truth",
        "Without a known answer there is no precision or recall, only opinions about opinions.",
        [5],
        [
          [
            "Seed defects (mutation testing): inject known defects into copies of builds, such as removed focus ring, contrast drop, missing label, 320px overflow, dead error state. Keep the answer key private.",
            "Mutation manifest, held by a person who is not a reviewer.",
            "At least 15 distinct seeded defects per build, covering static, rendered and judgment rules.",
          ],
          [
            "Create expert-adjudicated truth for natural issues: two or more experts label independently of tool output, with a tie-breaker.",
            "Adjudication log.",
            "Expert agreement is reported, not assumed.",
          ],
          [
            "Document how ground truth was built and how reliable it is.",
            "GROUND-TRUTH.md.",
            "Limits of the truth set are stated.",
          ],
        ],
      ),
      step(
        "V5.3",
        "Ethics, freezing and hold-out",
        "Tuning on the same builds you report on inflates every number.",
        [5],
        [
          [
            "Only review builds you own, have permission for, or that are openly licensed public demos. No active testing of third-party production systems.",
            "Permission record per build.",
            "Each corpus row has a permission basis.",
          ],
          [
            "Freeze: archive commits or snapshots, test data and browser versions, with hashes.",
            "Archive manifest.",
            "A third party can rebuild the exact review target.",
          ],
          [
            "Split into development and hold-out. Tune rules on development only. Report final numbers on hold-out.",
            "Split file committed before tuning.",
            "No hold-out build appears in any rule-change commit message or fixture.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V6",
    title: "Validate the tooling",
    goal: "Measure how often the scanner and rendered checks are right, and publish the cases where they are not.",
    gate: "Every static rule has measured precision, every rendered check has a measured flake rate, and each rule has a disposition against the pre-registered thresholds.",
    steps: [
      step(
        "V6.1",
        "Scanner correctness",
        "A hit is only a candidate. How often it holds up determines how much to trust it.",
        [2, 5],
        [
          [
            "Positive and negative fixtures for each of the 50 static rules, enforced in CI.",
            "tests/fixtures per rule.",
            "CI fails if a rule has no positive or no negative fixture.",
          ],
          [
            "Run the scanner on the corpus. A human confirms each hit in a browser to compute per-rule precision, and the seeded manifest gives recall.",
            "Hit-review spreadsheet and computed metrics.",
            "Precision and recall are reported per rule with counts, not just rates.",
          ],
          [
            "Measure each ‘AI tell’ rule’s base rate: how often it fires on AI-generated vs human-designed builds. A rule that fires equally on both doesn’t discriminate.",
            "Per-rule fire-rate table by provenance.",
            "Rules whose tell rate is not clearly higher in AI builds are relabelled as general quality heuristics, not AI detectors.",
          ],
          [
            "Apply the pre-registered disposition to each rule: keep, tighten, advisory or remove. Publish the false-positive catalogue.",
            "Disposition table.",
            "Every rule has a disposition and a reason tied to a measured number.",
          ],
        ],
      ),
      step(
        "V6.2",
        "Robustness and safety",
        "A reviewer tool reads untrusted repositories, so it has to be safe and predictable.",
        [5],
        [
          [
            "Test determinism and hostile input: identical output on repeat runs, stable ordering, no code execution, symlink loops, path traversal, huge or binary files, odd encodings, pathological input for regex backtracking.",
            "Test suite and timing log.",
            "All cases complete within a stated time limit and exit with the documented codes.",
          ],
          [
            "Run the suite on Python 3.10–3.13 across Linux, macOS and Windows.",
            "CI matrix result.",
            "Green on every cell, or the unsupported cell is documented.",
          ],
          [
            "Document what the scanner can and can’t read: Tailwind v3/v4, CSS modules, CSS-in-JS, Vue/Svelte/Astro templates, plain CSS.",
            "Supported-stack table with fixtures.",
            "Each ‘supported’ entry has a passing fixture.",
          ],
        ],
      ),
      step(
        "V6.3",
        "Rendered checks harness",
        "Browser checks vary between engines and runs.",
        [2, 3, 5],
        [
          [
            "Run each Playwright template on fixtures with known passes and failures, at least 10 times each, on Chromium, Firefox and WebKit.",
            "Run logs and flake-rate table.",
            "Flake rate meets the pre-registered limit, or the check is marked unstable.",
          ],
          [
            "Compare axe results with a manual WCAG evaluation on the corpus: false positives, false negatives and incomplete counts.",
            "Comparison table by success criterion.",
            "Per-criterion miss rates are published beside the axe result in the report template.",
          ],
          [
            "Test the awkward cases: SPA route changes, authenticated views, shadow DOM, iframes, canvas, infinite scroll.",
            "Fixture results.",
            "Each case either works or is listed as a known blind spot.",
          ],
        ],
      ),
      step(
        "V6.4",
        "Supply chain and self-application",
        "The kit asks others to pin and review. It should do the same.",
        [5],
        [
          [
            "Pin GitHub Actions to full SHAs, pin dependencies by hash, and sign or attest release artifacts.",
            "Workflow files and release record.",
            "No floating tags, no placeholder SHAs in an enforcing workflow.",
          ],
          [
            "Run the kit’s own method on the kit’s handbook UI (accessibility, sameness, states) and publish the report, as saaf-tripwire did with its own guard.",
            "docs/self-audit/REPORT.md.",
            "The report follows its own template, with rejected candidates and limits.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V7",
    title: "Measure reviewer reliability",
    goal: "Find out whether independent people, and independent agent runs, reach the same findings from the same contracts.",
    gate: "Per-rule agreement is measured on the hold-out corpus. Rules below threshold are rewritten or demoted to advisory.",
    steps: [
      step(
        "V7.1",
        "Reviewer panel",
        "If only the author can apply the rules, the method is the author.",
        [5],
        [
          [
            "Recruit at least 3 independent human reviewers per build: not the author, mixed backgrounds (visual designer, accessibility specialist, front-end engineer, one new to the kit). Record experience and conflicts of interest.",
            "Panel roster with COI statements.",
            "No reviewer authored the kit or the build.",
          ],
          [
            "Treat AI agents as separate raters. Record model, version, prompt hash and settings, and run each at least 3 times per build to measure run-to-run variance. Never count agent agreement as human validation.",
            "Agent run log.",
            "Variance across repeated runs is reported per rule.",
          ],
        ],
      ),
      step(
        "V7.2",
        "Protocol",
        "Agreement is only informative when reviewers are independent.",
        [5],
        [
          [
            "Train reviewers for 60–90 minutes with the kit and the anchors. They must pass the anchor quiz before rating the corpus.",
            "Training record and quiz scores.",
            "Every reviewer meets the pre-registered anchor score.",
          ],
          [
            "Run it blind: independent work, no discussion, randomized build order, a time box, the same pinned target and brief, and the seeded defects hidden.",
            "Session log.",
            "No reviewer saw another’s output before submitting.",
          ],
          [
            "Capture for each finding: rule, location, evidence, severity, confidence and time spent.",
            "Findings export in the schema.",
            "No finding lacks an evidence record.",
          ],
        ],
      ),
      step(
        "V7.3",
        "Metrics",
        "Report enough to let others judge the number.",
        [5],
        [
          [
            "Compute per-rule agreement: Cohen’s κ for two raters, Fleiss’ κ or Krippendorff’s α for three or more. Always report raw percentage agreement and prevalence too, since κ misleads when one outcome dominates. Add bootstrap confidence intervals.",
            "Analysis notebook and output tables.",
            "Each rule has agreement, raw agreement, prevalence and interval.",
          ],
          [
            "Compute finding-level precision and recall against adjudicated truth and seeded defects, plus weighted κ for severity.",
            "Result tables.",
            "Numbers are given as counts and rates.",
          ],
          [
            "Record efficiency: time, coverage reached, evidence completeness.",
            "Efficiency table.",
            "Compared with the pre-registered time box.",
          ],
        ],
      ),
      step(
        "V7.4",
        "Adjudicate and iterate",
        "Disagreement is data about the rule, not noise about the reviewers.",
        [2, 5],
        [
          [
            "Classify each disagreement: ambiguous rule, missing evidence, genuine taste difference, tool error. Rewrite the rule and bump the version.",
            "Disagreement log.",
            "Every disagreement has a cause and an action.",
          ],
          [
            "Run round 2 on fresh builds with fresh reviewers for changed rules, until the stopping rule is met.",
            "Round 2 results.",
            "The number of rounds does not exceed the pre-registered maximum.",
          ],
          [
            "Rules still below threshold are labelled advisory and excluded from gating.",
            "Rule status table.",
            "No advisory rule has ci_gate=true.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V8",
    title: "Test against real user outcomes",
    goal: "Check whether the things the kit flags are the things that actually trip people up, and whether fixing them helps.",
    gate: "At least two builds are tested with real participants, including assistive-technology users, and the link between findings and observed failures is reported with its limits.",
    steps: [
      step(
        "V8.1",
        "Study design",
        "User evidence is only credible if it was planned.",
        [5],
        [
          [
            "Pre-register tasks, success measures (completion, time, errors, single ease question or SUS), participants and analysis for two or three builds whose users can be recruited.",
            "STUDY-PLAN.md committed before sessions.",
            "Primary measures and exclusion rules are stated up front.",
          ],
          [
            "Plan consent, privacy, synthetic data, compensation and retention. Seek an ethics review if your organisation requires one.",
            "Consent form and data plan.",
            "No participant data is collected before consent exists.",
          ],
          [
            "Pilot with two participants and fix the protocol.",
            "Pilot notes.",
            "Instructions are unambiguous and tasks are completable by the pilot.",
          ],
        ],
      ),
      step(
        "V8.2",
        "Do findings predict outcomes?",
        "A finding that never affects anyone is a cosmetic opinion.",
        [5],
        [
          [
            "Compare P0/P1 findings with observed participant failures (positive predictive value), and list observed failures the kit missed (miss rate).",
            "Findings-to-observations table.",
            "Both numbers are reported with counts. Small n is called formative.",
          ],
          [
            "Remediate following the kit, re-test with new participants, and compare before and after on the pre-registered measures.",
            "Before/after results with uncertainty.",
            "Null or negative results are published.",
          ],
        ],
      ),
      step(
        "V8.3",
        "Accessibility with disabled users",
        "Automated checks and expert audits miss barriers that real users find at once.",
        [3, 5],
        [
          [
            "Recruit participants who use screen readers, magnification, voice control, switch access or keyboard-only. Compensate them. Test on their own setups.",
            "Session notes, with consent.",
            "Each AT type in the review plan has at least one participant, or an explicit gap.",
          ],
          [
            "Compare their barriers with axe and the manual kit results, and list every barrier the kit did not flag.",
            "Missed-barrier list.",
            "Each missed barrier has a proposed rule change or a documented limit.",
          ],
        ],
      ),
      step(
        "V8.4",
        "Test the sameness claims separately",
        "Being distinctive may not improve task success, and the kit should not assume that it does.",
        [5],
        [
          [
            "Run a blinded lookalike test: participants try to pick the product from a shuffled set that includes baseline AI output. Use at least 20 participants for any claim. Fewer is formative.",
            "Study record: baseline prompt and model version, shuffled set, instructions, n, answers.",
            "Identification rate is compared with chance, with an interval.",
          ],
          [
            "Measure recall and perceived fit or trust, separately from task success. Test whether distinctiveness ratings predict any of them.",
            "Analysis output.",
            "Null results are reported as null.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V9",
    title: "Verify remediation advice",
    goal: "Show that fixes proposed by the kit work, don’t break things, and don’t manufacture a new kind of sameness.",
    gate: "Fix-efficacy and convergence results are published for at least five projects.",
    steps: [
      step(
        "V9.1",
        "Fix efficacy",
        "‘Fixed’ means demonstrated in staging, not merged.",
        [1, 5],
        [
          [
            "For every P0–P2 fix, re-run the original repro and record the fixed-in-staging rate, regressions and time to fix.",
            "Before/after evidence records.",
            "Every claimed fix has a passing re-test record.",
          ],
          [
            "Re-test fixes at other widths, themes, states and by keyboard.",
            "Variant matrix.",
            "Variant counts checked and affected are reported.",
          ],
        ],
      ),
      step(
        "V9.2",
        "Does the advice cause new sameness?",
        "If every project removes the same ‘AI tells’ in the same way, the kit produces the next median.",
        [5],
        [
          [
            "Have independent teams apply the kit’s ‘replace the default’ guidance to at least 5 projects. Rank the outputs by similarity in a blind comparison.",
            "Blind similarity ranking.",
            "The outputs are reported as divergent or convergent, with the method.",
          ],
          [
            "If outputs converge, revise the guidance so that it requires product-derived inputs (real content, anti-references, tokens) before any visual proposal.",
            "Guidance diff, then a re-run.",
            "The re-run shows less convergence, or the limit is documented.",
          ],
        ],
      ),
    ],
  },
  {
    id: "V10",
    title: "Publish, govern, maintain",
    goal: "Make a scoped, dated, honest claim. Keep it true as tools, standards and models change.",
    gate: "A validation report, an independent audit and a maintenance calendar are published, with a claim limited to what was tested.",
    steps: [
      step(
        "V10.1",
        "Validation report",
        "A result nobody can inspect is a marketing line.",
        [5],
        [
          [
            "Publish claims, pre-registered thresholds, corpus, reviewers, per-rule results, failures, protocol deviations and threats. Include anonymised raw data.",
            "VALIDATION-REPORT.md plus a data directory.",
            "Every pre-registered threshold shows a result next to it, including misses.",
          ],
          [
            "Publish a rule status table: validated, provisional, advisory, removed.",
            "Rule status table.",
            "Status matches the measured numbers and the dispositions.",
          ],
        ],
      ),
      step(
        "V10.2",
        "Scoped claim",
        "‘Validated’ without a scope is untestable.",
        [5, 3],
        [
          [
            "Write the public statement as: UI Tripwire vX validated for profiles [..] on corpus [..]; rules [..] at tier [..]; not validated for [..].",
            "README claim block.",
            "The statement names profiles, version, corpus and exclusions.",
          ],
        ],
      ),
      step(
        "V10.3",
        "Independent audit",
        "The author can’t be the final reviewer.",
        [5],
        [
          [
            "Have someone not involved review the kit, the data and the report, ideally using the kit’s own method.",
            "External review report.",
            "Every external finding is fixed or published with a reason.",
          ],
        ],
      ),
      step(
        "V10.4",
        "Maintenance",
        "WCAG, axe, Lighthouse, Playwright, browsers and AI generators all move.",
        [5],
        [
          [
            "Define revalidation triggers: rule or schema change, major version of axe/Lighthouse/Playwright, a new WCAG version, a new generator or model family. Set a quarterly review.",
            "MAINTENANCE.md and a calendar entry.",
            "Each trigger maps to the evidence it invalidates.",
          ],
          [
            "Track real-world outcomes of findings (accepted, rejected, false positive) and recompute precision monthly.",
            "Outcome log and a dashboard.",
            "A rule whose precision drops below threshold is automatically flagged.",
          ],
          [
            "Name an owner and a deprecation process for rules and tools.",
            "Owners file.",
            "Every rule and tool has an owner.",
          ],
        ],
      ),
    ],
  },
];
