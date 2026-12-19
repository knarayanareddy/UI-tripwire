# Threat register (draft)

**Status:** DRAFT, 2026-12-19. This register lists what could make the validation results wrong or misleading. It is not approved and has no mitigation evidence yet.

| ID | Threat | Effect | Mitigation | Status |
|---|---|---|---|---|
| T-01 | Construct validity | Rules measure surface patterns, not usability or quality. | State non-claims in `CLAIMS.md`; define distinctiveness separately in `DISTINCTIVENESS.md` as a blinded real-pick test; validate against task outcomes only in a separate T3 study. | Open |
| T-02 | Regex precision | Static regexes match JSX, Tailwind and examples with low precision. | Measure precision per rule on adjudicated hits; treat hits as candidates only; demote weak rules. | Open |
| T-03 | Seeded defects are not natural defects | Recall on seeding may not match real-world defects. | Report seeded and natural-issue recall separately. | Open |
| T-04 | Reviewer bias and drift | Reviewers may know the rule author, the hypothesis or each other's ratings. | Three named independent reviewers, blinding, conflict records, frozen rubric, agreement statistics. | Open |
| T-05 | Leakage of hold-out data | Tuning on hold-out data inflates results. | Keep the answer key with a non-reviewer custodian; freeze protocol and release before access; log unblinding. | Open |
| T-06 | Gaming and Goodhart effects | Authors tune rules to the test set or to a score. | Fresh hold-out after each refinement round; no "overall score" substitute; cap refinement rounds. | Open |
| T-07 | Infeasible sampling | Required per-rule counts exceed the available corpus. | Use corpus-level minima with per-rule reporting where denominators exist; independent feasibility review before freeze. | Open |
| T-08 | Author-controlled timestamps | Git timestamps are not trusted proof of preregistration. | Use an external time-stamped registry or release before data collection. | Open |
| T-09 | Self-reported smoke results | Local runs are not reproducible by others and can drift. | Active CI for tests, typecheck and build; rerun smoke results after changes; archive logs. | Partly mitigated (CI added 2026-12-19) |
| T-10 | Editable browser storage | The Validation lab keeps data in `localStorage`, which the user can edit. | Label as prototype only; no study claims; server-side authenticated store before any real study. | Open |
| T-11 | Tool and standard drift | axe, Lighthouse, WCAG guidance and upstream skills change. | Pin versions and SHAs; record dates and environments; recheck upstream sources. | Open |
| T-12 | AI tool taste gatekeeping | Sameness rules become a blacklist and gate CI. | Cap sameness rules at P2, never CI-gating; require product intent before judgment; label sameness rules `author-judgment` with a non-measurement note. | Open |
| T-13 | Distinctiveness measure is untested | The proposed real-pick test has no approved protocol, sample size or pilot data, so "distinctive" cannot be claimed. | Keep the measure labelled proposed in `DISTINCTIVENESS.md`; report it as not tested until an approved protocol is run. | Open |
