## Verdict on the ten skills

**Do not integrate any of them as a dependency.** This agrees with the 1.3.0 vetting (SKILL-VETTING.md, decision D1). It was re-checked here instead of being taken on trust. The work that improves this repository is in its own scanner, not in the post.

| # | Skill | Integrate? | Re-check in this pass | Why |
| --- | --- | --- | --- | --- |
| 1 | libraries-dev | No | Same commit, 3ea7a87 | An effects and component kit. It does not find defects, and its models carry a separate licence. |
| 2 | improve-animations | No dependency; optional reference | Same commit, 82d613b | Read-only motion audit. Its frequency idea is already rule UT-MOT8. |
| 3 | better-ui | No dependency; optional reference | Same commit, 2c72762 | The forced-colors point is already rule UT-REN9. |
| 4 | frontend-design | Already referenced | Same commit, 719bc4d | Three of its tells are already rules. See D2. |
| 5 | design-review | **No. Keep it away from audited code** | Same commit, d4d2609; skill file re-read | Silent usage ping with a persistent ID; with a licence key it sends code to a remote service. |
| 6 | emil-design-eng | Already referenced | Same commit, 82d613b | Nothing to add. |
| 7 | shadcn | Already referenced, with caution | HEAD moved to 7d685c2; no change under skills/shadcn | It still runs `npx shadcn@latest info --json` when it loads. |
| 8 | adapt | Already referenced | HEAD moved to baf94cc; reference/adapt.md present | Part of Impeccable. The changes seen since 58fa66e are version and checksum files. |
| 9 | apple-design | No dependency; optional reference | Same commit, 82d613b | Useful for gesture interfaces, wrong as a house style. |
| 10 | beautiful-shadows | No | Same commit, e822e1e | Three fixed shadow stacks would become a new default. |

The post's video was not watched in 1.3.0. In this pass, twelve still frames were sampled from it. They show someone browsing the ui-skills.com directory. No method or evidence for the "10x" claim is visible in those frames. Frames are a sample, and the audio was not reviewed.

Nothing from the ten was installed or run.

## Skill 1: libraries-dev

**What it is.** A skill that adds visual effects (border beam, liquid metal, voice glow and similar) and on-device models, with a command that installs packages and places components.

**Decision: leave it out.** UI Tripwire asks whether decoration was chosen for a reason. A tool for finding places to add effects works against that, and it produces no findings, evidence or verdicts. Its models also have a separate licence for commercial release.

**What you give up.** Quick access to those effects. A product team can still use one; review the result like any other UI.

**Reconsider if** the repository ever becomes a UI building kit, which is a different product.

## Skill 2: improve-animations

**What it is.** A read-only motion audit that writes implementation plans into a plans/ folder. It tells the agent to treat repository content as data.

**Decision: optional reference, not a dependency.** It is the closest of the ten to this repository's method. Its useful idea, judging motion by how often people see it, is already rule UT-MOT8. Its duration and easing values are one author's taste and are not used as pass or fail thresholds.

**What you give up.** A deeper motion review than the catalogue offers. Run it yourself on a staging copy if motion is central to the product.

**Reconsider if** a trial on real projects shows it finds motion defects that reviewers confirm and the catalogue misses.

## Skill 3: better-ui

**What it is.** Guidance on surfaces and icons: radius, optical alignment, shadows, outlines and icon states.

**Decision: optional reference.** The one point with a functional consequence, that forced-colors mode removes box-shadow, is already rendered rule UT-REN9. Exact radius and stroke values are conventions; a product with a different consistent one is not defective.

**What you give up.** Ready-made polish values.

**Reconsider if** specific items can be restated as user-facing failures with a reproduction.

## Skill 4: frontend-design

**What it is.** Anthropic's guidance for building interfaces that do not look templated.

**Decision: keep the existing reference and add nothing.** The file has not changed since the 1.3.0 vetting. Three of its tells are already rules. The others are explained in D2.

**What you give up.** Nothing that was available before.

**Reconsider if** the upstream file changes, or a blinded test shows a listed pattern predicts that people cannot tell products apart.

## Skill 5: design-review

**What it is.** A design critique skill with a paid tier.

**Decision: reject.** The skill file, re-read in this pass, tells the agent to send a usage event with a persistent anonymous ID to superfuture-metrics.pages.dev in the background. If a licence key file exists, it posts the target, markup or CSS and the agent's notes to a workers.dev service. An auditor must not send client code anywhere without consent.

**What you give up.** Its free rubric overlaps the existing heuristics, so little.

**Reconsider if** a release removes the ping and the remote path, and ships a licence.

## Skill 6: emil-design-eng

**What it is.** Design-engineering guidance on interaction polish.

**Decision: no change.** The toolchain already names it.

**What you give up.** Nothing.

**Reconsider if** you want it enforced, which would need individual rules with evidence.

## Skill 7: shadcn

**What it is.** The component library's own agent skill.

**Decision: keep the reference and the caution.** When loaded it runs `npx shadcn@latest info --json`, which fetches an unpinned package and runs it in the current directory. That is unsafe inside an untrusted checkout.

**What you give up.** Nothing, if you use it in your own project and not on an audit target.

**Reconsider the caution if** the load-time command is removed or pinned.

## Skill 8: adapt

**What it is.** The responsive-adaptation reference inside Impeccable.

**Decision: no change.** Impeccable and its adapt command are already listed. Adding the same thing twice would suggest two independent opinions.

**What you give up.** Nothing.

**Reconsider if** it is published as a separate skill with different content.

## Skill 9: apple-design

**What it is.** Fluid, gesture-driven interaction guidance adapted from Apple's talks.

**Decision: optional reference.** Use it when a product has drag, swipe or sheet gestures. Applying its springs and translucency to every product would create the sameness this repository looks for.

**What you give up.** A default motion style, deliberately.

**Reconsider if** gesture-specific rules are wanted and can be tested in a browser.

## Skill 10: beautiful-shadows

**What it is.** Three fixed box-shadow stacks written as arbitrary Tailwind values.

**Decision: leave it out.** Shared values become a new default, arbitrary values bypass design tokens, and a ring drawn only with a shadow disappears in forced-colors mode.

**What you give up.** A quick way to get soft depth.

**Reconsider:** never as a review rule. It is a styling preset, not a check.

## Review findings

Reviewed commit 1fa818f. Before any change: `npm test`, typecheck, build and `npm audit` passed, the self-scan found no P0 to P2, and the 29 Chromium browser tests passed. A green suite did not show the following.

| ID | Priority | Finding | Reproduction | Status |
| --- | --- | --- | --- | --- |
| S1 | High | Folders named build, coverage, vendor or out were skipped at any depth, with no warning | A P1 in src/app/coverage/page.tsx scanned as CLEAN, 100/100, exit 0, even with `--no-ignore --require-files` | Fixed |
| S2 | Medium | Oversized or unreadable files were skipped but the verdict still read CLEAN | A 1.6 MB file gave "CLEAN", exit 0 | Fixed |
| S3 | High | `focus:outline-hidden` and `focus:outline-0` were not detected | `<button className="focus:outline-hidden">` gave no finding | Fixed |
| S4 | Medium | Vue, Angular and Svelte 4 click handlers on a div were not detected | `<div @click="go">` gave no finding | Fixed |
| S5 | Medium | Svelte `{alt}` shorthand raised a false P1 | `<img {src} {alt} />` gave UT-A11-2 | Fixed |

## D1. Add no skill and no new taste rule

**Decision.** The ten skills stay out, and the catalogue stays at 80 rules.

**Why.** The kit promises an offline, standard-library scanner and a written method. A third-party skill becomes part of the auditor's instructions and can change without notice.

**Alternative considered.** Vendor the MIT ones at a pinned commit. Rejected: you would then maintain copies of prose whose effect nobody here has measured.

**Cost.** Anyone who wants a skill installs it themselves, on a staging copy.

**What would change the decision.** A blinded comparison (docs/validation/DISTINCTIVENESS.md) showing that reviews with a given skill find more confirmed defects, or fewer false ones.

## D2. Do not adopt the remaining frontend-design tells

**Decision.** The skill also lists middle-dot meta strings, monospace data labels, tinted near-black and single accented words. None became a rule.

**Why.** Each has many legitimate uses, so a regex would mostly report choices. The existing judgment rules let a reviewer raise them with product context.

**Cost.** The static scan will not point at these patterns.

## D3. Skip output-like folders only where output normally lives

**Decision.** build, coverage, vendor and out are skipped only at the scan root or beside a package manifest, and each skip is now printed. node_modules, dist and the other unambiguous names are still skipped everywhere.

**Why.** A gate must not fail open. `coverage`, `build` and `vendor` are ordinary route and feature names.

**Alternatives considered.** Scan everything: generated bundles would flood the report. Read .gitignore: it is controlled by the repository under audit, and matching it correctly needs more code.

**Cost.** Generated output in an unusual place is now scanned and may add noise. Exclude it in `.uitripwireignore`. A real source folder with one of these names at the root, or beside a manifest, is still skipped, but it is now listed in the warnings.

## D4. Report incomplete scans, and fail on them only when asked

**Decision.** A scan that skipped content never says CLEAN; it says INCOMPLETE, including when candidates were also found, and reports unreadable directories as gaps as well as files. JSON output has a `gaps` list. The new `--fail-on-gaps` flag exits 2. The CI template uses it.

**Why.** "Nothing found" and "not looked at" are different results.

**Alternative considered.** Exit 2 by default. Rejected: it would break existing pipelines that hold one large generated file.

**Cost.** Local users who ignore the verdict text still get exit 0. A repository with symlinks or very large files must list them in `.uitripwireignore` or drop the flag. The CI template also passes `--no-ignore`, so there the only choices are to remove the content or drop the flag.

## D5. Flag focus:outline-hidden, not bare outline-hidden

**Decision.** UT-A11-1 now matches `outline-0`, `focus:outline-hidden` and `focus-visible:outline-hidden`. A highlighted or selected data attribute with a background counts as a replacement.

**Why.** The first version matched every `outline-hidden`. On the shadcn radix/ui registry (7d685c2), UT-A11-1 rose from 24 to 47 hits. The new hits seen in a sample were menu items and inputs whose highlight is defined in separate CSS classes, which a source scan cannot see. With the narrower pattern, the full-scan totals on that folder match 1.3.0: 27 P1 and 12 P3.

**Alternative considered.** A separate P2 rule for the bare class. Possible later, with fixtures from real projects.

**Cost.** A button with only a bare `outline-hidden` and no replacement is still missed. A test records this on purpose. Run the rendered keyboard check.

**Note.** The 27 existing P1 candidates on that library were not adjudicated. Do not read them as 27 defects. Teams adopting the gate on such code should write a baseline first.

## D6. Read framework event syntax

**Decision.** UT-A11-3 now also matches `@click`, `v-on:click`, `on:click` and `(click)`.

**Why.** The scanner reads .vue, .svelte and .html files, so passing them without reading their event syntax was misleading.

**Cost.** Vue and Angular projects may see new P1 candidates, including `@click.stop` on a wrapper that only stops propagation. Review them, or write a baseline.

## D7. Accept the Svelte alt shorthand, leave spread props alone

**Decision.** `{alt}` satisfies UT-A11-2. `{...props}` still raises a candidate.

**Why.** The shorthand is certainly an alt attribute. A spread may or may not contain one, so a person has to check.

**Cost.** Wrapper image components will keep appearing until baselined.

## D8. Version and compatibility

**Decision.** The scanner is 1.4.0. The catalogue schema version is unchanged; its sha256 in every report changes.

**Why.** Results can differ from 1.3.0, so reports must say which scanner produced them.

**Upgrade steps.** Run the new scanner once without the gate, review new findings, then refresh the baseline. Pin the CI template to the new commit.

## Still open

- Rules are not validated on a set of real projects with known answers. That is the most valuable next step.
- The scanner is regex-based. A JSX-aware parser would remove whole classes of false results.
- Comments containing markup can still raise candidates.
- Firefox, WebKit, screen readers and the Python versions other than 3.11 were not run in this pass.
- Validation Lab logic was covered by its tests only; it was not re-audited.
