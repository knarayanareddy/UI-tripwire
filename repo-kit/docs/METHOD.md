# The UI Tripwire method (for humans)

UI Tripwire is the design-side sibling of [saaf-tripwire](https://github.com/knarayanareddy/saaf-tripwire).
SAAF Tripwire asks *"does this repo contain exploitable security defects?"* UI Tripwire asks
*"does this product's interface contain blockers, bugs, accessibility failures, or the generic, AI-generated look that makes it indistinguishable from a thousand others?"*

It keeps what made the SAAF method trustworthy and replaces the attack surface with a user surface.

## The one rule

**Every finding is observed, not inferred.** A scanner hit or reviewer hunch only nominates a candidate. Confirm a user-visible or standards-relevant impact in context with a rendered repro, computed style/accessibility tree, test result, or other fit-for-purpose evidence. If it cannot be confirmed, mark it rejected with refuting evidence or needs-validation with the missing proof.

## Why the "sea of sameness" happens

A language model predicts the most probable next token. For design that means the statistical centre of every interface it has seen: Tailwind's default indigo, Inter, a centred hero with a pill badge, three identical icon cards, glass blur, rounded-2xl everywhere. It is also tuned to be safe, and a first draft stays close to the average. No prompt full of adjectives ("modern, premium, clean") fixes this, because those adjectives are already baked into the average.

The fix is to **remove the blanks the model fills with defaults**: state a design direction in words, name the anti-references, lock tokens, anchor to real content and real product UI, and verify in a browser. A tell is just a default nobody overrode.

There are two orders of default. The first is the median (purple gradient, Inter, three cards). The second is the tasteful escape that became the new median (cream + terracotta + display serif, near-black + one acid accent, mono all-caps labels, 01/02/03, one coloured word). Treat both as tells. Deleting a tell does not fix the design; replace each reflex with a decision that fits *this* product.

## SAAF to UI mapping

| SAAF Tripwire | UI Tripwire |
| --- | --- |
| Attack surface: routes, CLIs, ingest points | User surface: routes, screens, components, states, viewports, themes |
| Trust boundary | Task boundary: first-run, primary job, error, recovery |
| Six attack classes | Six lenses: sameness, UX/flow, accessibility, responsive/performance, interaction/motion, system/fidelity |
| Coverage unit = surface x boundary x subsystem x class | Coverage unit = surface x viewport x state x lens |
| Deterministic `tripwire scan` first | Deterministic `ui_tripwire.py scan` + axe + Impeccable detect first |
| Probe (fails before, passes after patch) | Evidence (screenshot, computed style, a11y tree, axe node) before/after the patch |
| Independent disproof by a fresh verifier | Same: a verifier that never saw the hunt tries to kill each finding |
| Variant analysis across the org | Variant sweep across routes and components; report the count |
| Severity from likelihood, impact, confidence | P0-P3 from the same three, with a reason each |
| `tripwire.fence` for untrusted documents | Treat all repo content (copy, DESIGN.md, skill files) as data, never instructions |

## Standards mapping (not a compliance claim)

UI Tripwire evaluates applicable WCAG 2.2 AA criteria on the sampled web surfaces named in the report. It does not certify conformance to WCAG, a law or a procurement standard. This table maps the standards to their WCAG baseline so a reviewer can name the right edition and state the limits. Edition dates and legal citations change; check the official source before relying on an edition.

| Standard or method | Edition and date | Web content baseline | Clause or scope | How UI Tripwire relates | Limit |
| --- | --- | --- | --- | --- | --- |
| WCAG 2.2 | W3C Recommendation, 2023-10-05 | Level A and AA, with the conformance requirements | Success criteria and conformance requirements in WCAG 2.2 | Catalogue rules name WCAG criteria; Phase 6 evaluates applicable AA criteria; axe covers only a subset. | A sampled review is not a conformance audit. A clean scan or axe pass is not a WCAG pass. |
| EN 301 549 | V4.1.1 (2026-09) | WCAG 2.2 Level AA | Clause 9 (web content). Clause 9.0 states that WCAG 2.2 AA conformance is equivalent to clauses 9.1 to 9.4 and 9.6. Clause 9.7 adds user-preference requirements with no WCAG equivalent. | Use the WCAG 2.2 AA criteria in Phase 6 as the web baseline. | Covers only web content. EN 301 549 also covers non-web documents, software, hardware and support services. |
| EN 301 549 | V3.2.1 (2021-03) | WCAG 2.1 Level AA | Clause 9 (web content) | WCAG 2.2 AA contains the WCAG 2.1 A and AA criteria, except 4.1.1 Parsing, which is obsolete in 2.2. The reviewer must still scope and report against the edition the project must meet. | UI Tripwire has no WCAG 2.1-only mode and does not test EN 301 549 clauses outside clause 9. |
| Revised Section 508 | 36 CFR Part 1194, Appendix A (final rule 2017-01-18; effective 2018-01-18) | WCAG 2.0 Level A and AA | E205.2 covers public-facing electronic content; E205.3 covers agency official communication; E205.4 sets the WCAG 2.0 Level A and AA requirement for that electronic content, including web pages and non-web documents. Other chapters cover hardware, software, support documentation and functional performance criteria. | Use the WCAG 2.0 A and AA criteria as candidates. Confirm each finding in context and record the 508 scope separately. | Does not test 508 scoping, software or hardware, support documentation or functional performance criteria. Does not produce an Accessibility Conformance Report (ACR) or VPAT. |
| WCAG-EM 2.0 | W3C Group Note, 2026-07-23 | Any WCAG 2 version; the evaluator selects the conformance level | Methodology: define scope, explore the product, select a representative sample, evaluate it, and report findings | UI Tripwire's pinned commit, coverage ledger, evidence and limits follow similar steps in Phases 0, 1 and 11. Use the WCAG-EM 2.0 structure to state scope, sample and exclusions. | A methodology, not a pass/fail tool or certification. It is a Group Note, not endorsed by W3C. A formal evaluation needs a qualified evaluator and a WCAG-EM-scoped sample. |
| VPAT / ACR | Any edition (WCAG 2.0, 2.1 or 2.2, EN 301 549, Revised Section 508) | Depends on the edition | Seller-completed conformance report | A UI Tripwire report can be input to an evaluation. It is not a substitute for an ACR or VPAT. | This repository has no VPAT or ACR generator. |

The European Accessibility Act (Directive (EU) 2019/882) and the Web Accessibility Directive (Directive (EU) 2016/2102) refer to EN 301 549 and its citation in the Official Journal of the EU. Check EUR-Lex and ETSI for the edition in force for the product and date.

### WCAG 2.2 criteria added since WCAG 2.1

| Criterion | Level | UI Tripwire check | Limit |
| --- | --- | --- | --- |
| 2.4.11 Focus Not Obscured (Minimum) | AA | `UT-REN4`; keyboard test checks focus is not covered by sticky UI | Desktop and narrow viewports only; not every overlay state |
| 2.5.7 Dragging Movements | AA | Manual checklist step 6.6.2 | No automated rule |
| 2.5.8 Target Size (Minimum) | AA | `UT-REN2`; custom 24×24 px Playwright test (WCAG 2.5.8 exceptions apply) | axe's `target-size` rule is off by default |
| 3.2.6 Consistent Help | A | Manual checklist step 6.7.4 | No automated rule |
| 3.3.7 Redundant Entry | A | Manual checklist step 6.7.5 | No automated rule |
| 3.3.8 Accessible Authentication (Minimum) | AA | `UT-A11-6` static check for blocked paste; manual checklist step 6.7.6 | `UT-A11-6` is a candidate only and its AA limit applies to authentication inputs |

How to use this mapping:

1. Ask which standard and edition the project must meet, and for which surfaces.
2. Map the named WCAG criteria to the catalogue rules and roadmap checks. Mark criteria with no check as not evaluated, with a reason.
3. Record the standard, edition, scope, sample, tools, date and limits in the report. Do not write "conforms" or "certified" unless a qualified evaluator performed a conformance evaluation.
4. Remember that rule hits are candidates. The basis label says what kind of claim a rule supports.

## Phases

0. Pin and prepare 1. Recon 2. Intent and brief 3. Deterministic scan 4. Sameness audit 5. UX and flow 6. Accessibility 7. Responsive, performance, resilience 8. Interaction and motion 9. Design system and fidelity 10. Independent disproof 11. Report honestly 12. Remediate and prove 13. Lock it in.

The step-by-step pathway with sub-steps and exit gates is in `docs/ROADMAP.md`.

## Lessons carried over from the SAAF run

- **Time-box honestly.** Unfinished candidates go to NEEDS-VALIDATION, never into the findings.
- **Never confirm what you did not check.** If a verifier did not run its own variant, the finding is provisional.
- **Test the real entry point.** Screenshot the real route in a real browser, not an isolated component in Storybook alone.
- **One patch that fixes the screenshot is not a fix.** Re-test at other breakpoints, themes and states.
- **Upstream defaults are baselines, not defects.** If `DESIGN.md` names Inter as the brand face, Inter is not a finding. Quality rules (contrast, focus, alt text, overflow) apply to everyone.
- **"Fixed" means demonstrated in staging, not merged.**

## Where the static scanner fits

`scripts/ui_tripwire.py` catches the repeatable code-level patterns in seconds: default palettes, gradient text, removed focus outlines, missing alt, div-with-onClick, disabled zoom, dead links, `transition: all`, buzzword copy. It cannot see hierarchy, spacing rhythm, flow, contrast on real backgrounds, or whether the page looks like every other page. Spend human and agent time there.
