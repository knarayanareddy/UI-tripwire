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
