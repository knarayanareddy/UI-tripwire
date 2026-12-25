## Verdict in one paragraph

Nothing further from the ten-skill post should be integrated. The repository had already reviewed that post (see Skill review) and reached the same answer. What would make the kit better is not more taste: it is a P1 gate that reports what it says it reports. This review found that the most common way to remove a focus indicator in a Tailwind project passed that gate. Version 1.3.0 of the scanner fixes it, fixes a second silent pass, tightens the exit-code contract, and adds one rendered check for what source matching cannot see.

## What was reviewed and how

Base commit 61240d3. Before any change: 34 scanner tests, the kit, rule, lab and parity tests, the typecheck and the build passed; npm audit reported 0 vulnerabilities; the self-scan had 5 P3 candidates and no P0 to P2. Then small adversarial inputs were written for individual rules and for the command line, and each suspected defect was reproduced or discarded.

The post was read through the api.fxtwitter.com mirror because x.com returned an empty page. Its video was not watched. Not every upstream skill was re-read: see the re-check table.

The handbook text, roadmap content and Validation Lab were not reviewed line by line. No assistive-technology testing was done. Firefox and WebKit were not run. Local runs used Node 20 and Python 3.11, not the Node 22 and 24 and Python 3.9 to 3.13 matrix in CI. The GitHub Actions workflows were not executed on GitHub.

## Findings

| ID | Priority | Finding on 61240d3 | Reproduction | Status |
| --- | --- | --- | --- | --- |
| S1 | High | Removed focus outline not reported: the exemption matched the violation itself | focus:outline-none, focus-visible:outline-none and button:focus with outline none all exit 0 at fail-on P1 | Fixed |
| S2 | High | Icon-only button with an inline SVG that has child paths not reported | button containing svg containing path exits 0 | Fixed |
| S3 | Medium | Crashes exit 1, the same code as "findings found" | Unwritable --output, list as baseline file, number in rules array: each prints a traceback | Fixed |
| S4 | Medium | A scan of zero files reports CLEAN 100/100 | Scan an empty directory | Opt-in guard added |
| S5 | Medium | UT-REN9 and focus visibility have no automated rendered check in the kit | No Playwright template covers them | Template added |

One candidate was rejected. maximum-scale=1.5 is reported by UT-TYP3, which first looked like a bad regex boundary. It is correct to report it, because that setting still stops zoom at less than 200 percent.

## Ten skills re-check

| Skill | Upstream commit seen | What was re-checked | Verdict |
| --- | --- | --- | --- |
| libraries-dev | 3ea7a87, unchanged | Commit only | Stands: do not integrate |
| improve-animations | 82d613b, unchanged | Skill file read in part | Stands: optional reference |
| better-ui | 2c72762, unchanged | Skill file read in part | Stands: optional reference |
| frontend-design | 719bc4d, unchanged | Commit only | Stands: already covered |
| design-review | d4d2609, unchanged | Usage ping and Pro upload lines confirmed in the skill file | Stands: reject |
| emil-design-eng | 82d613b, unchanged | Commit only | Stands: already covered |
| shadcn | 7d685c2, moved from 3f0c4ac | Load-time npx shadcn@latest command still present | Stands: use on a staging copy |
| adapt | baf94cc, moved from 58fa66e | Reference file still exists | Stands: already covered |
| apple-design | 82d613b, unchanged | Commit only | Stands: optional reference |
| beautiful-shadows | e822e1e, unchanged | Skill file read | Stands: do not integrate |

## E1. Add no skill, dependency or rule from the post

**Decision.** The catalogue stays at 80 rules. Nothing is installed or vendored.

**Why.** The five ideas worth having are already rules (UT-TYP6, UT-CPY7, UT-REN9, UT-MOT8, UT-MOT9). A second pass over the same ten items gives no new evidence, and adding rules to show activity would be the kind of unsupported default this kit looks for. The post offers no measurement behind "10x".

**Alternative considered.** List all ten in the Toolchain page. Rejected: a listing reads as an endorsement, and one of them sends a usage ping and can upload reviewed markup.

**What would change the answer.** A skill that finds a defect on real projects that no current rule finds, with a licence, no network calls and a pinned commit.

## E2. An exemption must show a replacement, not the word focus

**Decision.** UT-A11-1 is now silenced only by a visible replacement: a focus-prefixed ring, outline, border, shadow, underline or background utility; a CSS focus block that declares a non-empty, non-transparent one; or the :focus:not(:focus-visible) pattern.

**Why.** The old exemption listed focus-visible, focus:outline and :focus. The string focus:outline-none contains focus:outline, and button:focus contains :focus, so the violation exempted itself. A P1 gate that stays green on this is worse than no gate, because people stop looking.

**Alternative considered.** Delete the exemption and report every outline removal. Rejected: it would flag every correct shadcn-style component and teach users to ignore the rule.

**Alternative considered.** Parse CSS and resolve the cascade. Rejected for now: it needs a parser, breaks the standard-library promise recorded in D3, and still could not resolve Tailwind classes or runtime styles.

**Cost.** More candidates. Known false positives: a replacement declared in a different CSS rule (:focus removes, a later :focus-visible adds), a class list split over several lines, and indicators drawn by a parent or pseudo-element. For a P1 accessibility rule, a candidate a reviewer can dismiss is preferable to a silent pass.

**Known misses.** Any focus: background or shadow utility counts, even a very faint one. The rendered check in E5 is the backstop.

## E3. A bare outline declaration reads its whole block

**Decision.** When a matched line is only an outline declaration, both engines walk back up to 20 lines to the line that opened the block, then apply the exemption to the block.

**Why.** Formatted CSS puts the selector, the removal and the replacement on three lines. Line-only matching would flag correct code, and it is how most stylesheets are written.

**Alternative considered.** Apply the walk-back to every per-match rule. Rejected: braces in JSX mean something else, and the change would alter results for rules that had no defect. The trigger excludes quotes and angle brackets so style objects and class attributes keep line behaviour.

## E4. Match inline SVG buttons, and respect their names

**Decision.** UT-A11-4 now matches a button whose only child is an svg with content, unless the svg has a non-empty title child or an aria-label.

**Why.** Most icon libraries and hand-pasted icons render as svg with paths. The old pattern only saw self-closing children.

**Cost and limits.** An icon wrapped in a span is still missed. The span is bounded at 1500 characters, following D4. On 1.4 MB of repeated unclosed button and svg tags the scan took about 6 seconds, against about 1 second before.

## E5. Ship a rendered focus check as a template

**Decision.** Add templates/playwright/focus-visible.ts and focus-visible.spec.ts. They tab through a page, compare focused and resting styles, and repeat under forced colors.

**Why.** Source matching cannot know what renders. Forced-colors mode removes box-shadow, so a ring drawn only with box-shadow passes a normal check and vanishes for those users. The repo's own e2e suite now runs the helper against four known cases in both modes, and against the handbook.

**Alternative considered.** Rely on axe. The existing templates already run it, and it does not perform this focused-versus-resting comparison.

**Limits.** It reads only the focused element, not pseudo-elements, parents or siblings. It does not measure contrast, size or obscuring. It was verified on Chromium only. It is a template: the CLI does not run it.

## E6. A crash must not look like a finding

**Decision.** Unexpected exceptions and malformed inputs exit 2 with a guard message.

**Why.** The documented contract is 0 clean, 1 findings, 2 guard error. CI users who treat 1 as "triage these" would have read a crash as a normal result.

**Cost.** The catch-all shortens the traceback to the exception type and message. That makes debugging the scanner itself slightly harder.

## E7. Fail on an empty scan only when asked

**Decision.** New flag --require-files; the CI template passes it. The default is unchanged.

**Why.** A wrong path or an over-broad ignore file gives a green job that checked nothing. The first attempt made this the default, and two existing tests failed: scanning a fully ignored or unreadable tree and exiting 0 is established behaviour. Changing it silently would break callers.

## E8. Version the scanner 1.3.0, not the project

**Decision.** Scanner 1.3.0. Rules schema stays 3. VERSION and package.json stay 1.0.0.

**Why.** The same input can now give a different result, and reports print the scanner version. Releasing the project belongs to the maintainer, as D11 says.

## E9. Ignore one test file in the self-scan

**Decision.** tests/e2e/focus-template.spec.ts is listed in .uitripwireignore with its reason.

**Why.** It holds deliberately broken focus CSS as test input. The corrected UT-A11-1 reported it as P1, which would have failed the self-scan gate. The hit is the rule working, on code that exists to be wrong.

**Trade-off.** As in D7, an ignored file can hide a real problem. It is one named file, and the CI template for other projects keeps --no-ignore.

## E10. Keep the handbook design

**Decision.** One new section in the existing style, rendered from this file by the existing markdown renderer.

**Why.** Same reasons as D9 and D10: no unreviewed restyle, and one source for GitHub and the app.

## How the new patterns work, piece by piece

**UT-A11-1, first branch.** A focus, focus-visible or focus-within prefix, optionally closed by a bracket for has-[] and data-[] forms, followed by ring, outline, border, shadow, underline or bg. Each utility lists the values that do not count, such as ring-0, outline-none, outline-hidden and shadow-none. Without those exclusions the removal would again exempt itself.

**UT-A11-1, second branch.** :focus:not(:focus-visible) hides the outline for pointer focus only and leaves keyboard focus alone, so it is accepted on its own.

**UT-A11-1, third branch.** A focus selector, then an opening brace, then a property that can draw an indicator, with a value that is not none, zero, transparent (anywhere in the value, including a shadow color) or inherit. Both gaps are length-bounded, as D4 requires. Zero counts as empty only when it is the whole value: the first draft treated box-shadow: 0 0 0 3px as empty because it starts with 0, and a test caught it.

**UT-A11-4.** A button with no aria-label, whose only child is either a self-closing element (the old behaviour) or an svg without aria-label whose content holds no non-empty title. Visible text before or after the svg stops the match.

## How to adopt

- Apply the patch on a branch from 61240d3 with git apply, or copy the supplied files over the same paths.
- Run npm ci, npm test, npm run typecheck and npm run build.
- Run npx playwright install chromium, then npm run test:e2e:chromium.
- Expect new UT-A11-1 and UT-A11-4 candidates in projects that passed before. Triage them before regenerating any baseline, or the baseline will accept real defects.
- In CI, move the pinned UI Tripwire ref to the commit that contains 1.3.0 before adding --require-files. Older scanners reject the unknown flag.

## Still open

- UT-A11-3 treats any role attribute as enough, even with no keyboard handler or tab stop.
- UT-A11-3 does not see member-expression tags such as motion.div.
- UT-A11-9 cannot see a wrapping label.
- UT-A11-11 is silenced for the whole project by a single reduced-motion mention.
- No rule has measured precision or recall, including the two changed here. A labelled sample of real repositories is the next thing worth building.
