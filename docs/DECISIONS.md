## Review verdict

The repository is unusually honest about its limits, and its existing checks pass: typecheck, build and `npm test`. The main problems were in the scanner itself, and its tests did not catch them. All findings below were reproduced on commit 0f7230c.

| ID | Priority | Finding | Evidence | Status |
| --- | --- | --- | --- | --- |
| R1 | High | Scan time grew with the square of file size for unclosed tags | 5k, 10k, 20k, 40k copies of `<img ` took 2, 8, 27, 97 s | Fixed |
| R2 | High | Browser scanner missed a P1 the CLI reported | One safe `focus-visible` line silenced every `outline-none` in the snippet | Fixed |
| R3 | High | `>` inside a tag broke matching both ways | `alt` after an arrow function was "missing"; `onClick` after `a > 0` was not seen | Fixed |
| R4 | High | Vite 7.3.7 had a critical dev-server advisory | `npm audit`; the config binds to 0.0.0.0 | Fixed |
| R5 | Medium | The documented self-scan exited 1 while the footer said no P0-P2 | 29 hits in test fixtures and 3 in components | Fixed |

## D1. Do not add the ten skills as dependencies

**Decision.** Nothing from the post is installed, vendored or required.

**Why.** The kit's selling point is an offline, standard-library scanner plus a written method. Third-party skills change without notice, some call remote services, and a skill's instructions become part of the auditor's prompt. That is the exact input the method says to distrust.

**Alternative considered.** Add all ten to the Toolchain page. Rejected: a list of ten suggests ten endorsements, and three of them should not be used for this job.

**Cost.** Users who want a skill install it themselves. Per-skill reasons are in SKILL-VETTING.md.

## D2. Rewrite ideas as rules instead of copying text

**Decision.** Five rules were added: UT-TYP6, UT-CPY7 (static), UT-REN9 (rendered), UT-MOT8, UT-MOT9 (judgment). The catalogue goes from 75 to 80.

**Why.** A rule carries a severity, a basis and a stated limit. A pasted skill does not. Wording is original and the inspiring source is named in `refs`.

**Why these five.** Each covers something no existing rule covered. Press feedback, reduced motion, hover-only reveals, default purple and oversized radius were already there.

**Why low severity.** All five are P2 or P3 review prompts. Four rest on third-party taste. UT-REN9 is labelled published guidance, not a WCAG criterion, because whether losing a shadow fails WCAG depends on what the shadow conveyed.

**Limit.** None of these rules has been validated on real projects. The two static ones have one positive and one negative fixture each, which shows the pattern works, not that the rule is useful.

## D3. Hide non-closing `>` before matching tag rules

**Decision.** For rules whose pattern starts with `<`, the scanner matches against a copy where `>` inside quotes, arrow functions and spaced comparisons is replaced by a placeholder. Offsets do not change, so line numbers and evidence come from the original file.

**Why.** It fixes the cause once for every tag rule, without rewriting each regex.

**Alternative considered.** A real JSX or HTML parser. It would be more accurate, but it breaks the standard-library-only promise, needs one parser per framework, and would not be shared with the browser scanner. It is the right next step if false results keep coming.

**Limits.** An unspaced comparison such as `{a>0}` is still missed. Comments or nested JSX with a lone apostrophe inside a tag can stop masking for that tag, which falls back to the old behaviour. The masker has a fixed step budget so it cannot become its own slowdown.

## D4. Bound every open-ended span

**Decision.** Spans like `[^>]*` became `[^>]{0,1500}`. UT-LAY2 has two spans in a row and uses 300.

**Why.** An unmatched `<img` made the engine read to the end of the file, once per tag. This repo scans untrusted pull requests in CI, so one small file could stall the job.

**Result.** In a benchmark of crafted 1.5 MB inputs the slowest single rule took about 8 seconds, and growth is linear. Before the change the same size would have taken over an hour by extrapolation from the 200 KB timing.

**Cost.** A tag longer than 1500 characters, for example one with a large inline data URI, is now skipped by tag rules. A crafted file can still cost tens of seconds, so the CI template also sets `timeout-minutes`.

**Why the old test missed it.** The repo already had a slowdown guard, but not for unclosed tags. A new test feeds four hostile shapes and requires each scan to finish within 30 seconds.

## D5. Make the browser scanner match the CLI, and test it

**Decision.** The exemption logic, project scope and hit cap were ported to `engine.ts`. A new test runs both engines on every fixture and on each bug found here, and fails on any difference.

**Why.** The comment said "mirrors the CLI" but nothing checked it. The existing fixture test showed each rule firing alone, so it could not see that one good line hid a bad one.

**Alternative considered.** Remove the browser scanner. Rejected: it is the fastest way to try the tool.

**Limit.** A pasted snippet has no file type, so the browser still applies style and markup rules together.

## D6. Scanner version 1.2.0

**Decision.** Bump the scanner version; keep the rules schema at version 3.

**Why.** The same input can now give different results, and reports print the scanner version. The rule fields did not change. The rules file hash in each report already identifies the new catalogue. Fingerprint construction is unchanged, so existing baselines keep working for unchanged findings.

## D7. Ignore fixtures, fix the component hits, gate the self-scan

**Decision.** Add `tests/fixtures/*` to `.uitripwireignore`, raise one 11px label to 12px, give ValidationLab inputs IDs, and run `scan . --fail-on P2` in CI.

**Found while fixing.** Once R3 was fixed, the scanner reported three more inputs on the same form. Their arrow-function handlers had been ending the tag early, so the old scanner never saw their placeholders.

**Why.** Fixtures are meant to trip rules. The footer claimed a clean P0-P2 result, so CI now enforces that claim.

**Honest note.** The ValidationLab inputs were already inside a `<label>`, so UT-A11-9 was a false positive there. Adding IDs satisfies the rule but is not an accessibility fix. The rule still cannot see a wrapping label.

**Trade-off.** An ignore entry can hide a real problem in that folder. The consumer CI template keeps `--no-ignore`.

## D8. Upgrade Vite by one patch

**Decision.** 7.3.7 to 7.3.8, pinned exactly.

**Why.** It clears the only `npm audit` finding with the smallest change. The advisory concerns a network-exposed dev server, and the README tells users to run `--host 0.0.0.0`. The built static page is not the affected part.

## D9. Keep the existing visual design

**Decision.** The handbook gains two sections in its current style. No restyle, no new fonts, no new effects.

**Why.** The request was to make the repo better, not different. Restyling it with these skills would be an unreviewed taste change.

## D10. One markdown source for this page

**Decision.** `docs/DECISIONS.md` and `docs/SKILL-VETTING.md` are rendered directly by the handbook with a small renderer.

**Why.** Readers on GitHub and in the app see the same text, so it cannot drift. The renderer supports only the syntax these files use; a markdown library would add a dependency for two pages.

## D11. No version or release number change for the project

**Decision.** Changes go under "Unreleased" in the changelog. `VERSION` and `package.json` stay at 1.0.0.

**Why.** Releasing is the maintainer's call, and GOVERNANCE.md owns that process.

## Still open

- Rules match text, not structure. UT-A11-9 cannot see a wrapping label.
- The scanner honours the target's `.uitripwireignore` unless `--no-ignore` is passed.
- The README calls the build self-contained, but the page loads fonts from Google Fonts.
- The nine earlier rendered rules and the new UT-REN9 are not run by the CLI.
- No rule, old or new, has measured precision or recall.
- A crafted file under the size limit can still make a scan slow, though no longer quadratically.

## What this review did not cover

The roadmap and Validation Lab content were sampled, not checked line by line. Firefox and WebKit were not run. No assistive-technology testing was done. The GitHub Actions workflows were edited but not executed on GitHub.
