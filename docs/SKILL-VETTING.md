## The short answer

None of the ten should become a dependency of UI Tripwire. Four are already covered, three are worth listing as optional references, and three should not be integrated. A few ideas from them are worth having, so they are rewritten as five new rules.

| # | Skill | Verdict | What changes in the repo | Licence seen |
| --- | --- | --- | --- | --- |
| 1 | libraries-dev | Do not integrate | Nothing | MIT code; separate model licence |
| 2 | improve-animations | Optional reference | Toolchain entry; rule UT-MOT8 | MIT |
| 3 | better-ui | Optional reference | Toolchain entry; rule UT-REN9 | MIT |
| 4 | frontend-design | Already covered, refresh | Rules UT-TYP6, UT-CPY7, UT-MOT9 | LICENSE.txt in the skill folder |
| 5 | design-review | Reject | Warning in the agent skill | No licence file found |
| 6 | emil-design-eng | Already covered | Nothing | MIT |
| 7 | shadcn | Already covered, add caution | Toolchain note | MIT |
| 8 | adapt | Already covered | Nothing | Apache-2.0 (Impeccable) |
| 9 | apple-design | Optional reference | Named in the motion toolchain entry | MIT |
| 10 | beautiful-shadows | Do not integrate | Nothing (forced-colors risk is covered by UT-REN9) | MIT |

## How this was checked

The post is [@kail_designs, "10 Skills to make your UI look 10x better"](https://x.com/kail_designs/status/2126002007727325437). X returned an empty page to a direct fetch, so the text and links were read through the public api.fxtwitter.com mirror. The attached video was not watched.

Each upstream repository was shallow-cloned and its skill file read, some only in part. Nothing was installed or run. The post offers no evidence for "10x", and this review did not test any skill's effect on a real UI.

Commits read: Jakubantalik/Libraries.dev 3ea7a87, emilkowalski/skills 82d613b, jakubkrehel/skills 2c72762, anthropics/skills 719bc4d, pbakaus/impeccable 58fa66e, mengto/skills e822e1e, shadcn-ui/ui 3f0c4ac, Superfuture/design-review d4d2609.

## 1. libraries-dev: do not integrate

It teaches an agent to add UI effects (border beam, thinking orbs, gooey shapes, liquid metal, voice glow) and three on-device models. Its `libraries apply` command installs packages and places components.

- It is a building kit, not a review method. It does not help find a defect.
- UI Tripwire asks whether decoration was chosen for a reason. A tool whose job is to find places for effects pushes the other way.
- The models have their own licence: free for development and non-commercial use, paid for commercial release. A Pro tier adds more commands.

A product team may still want one of these effects. That is a product decision, and the result should be reviewed like any other UI.

## 2. improve-animations: optional reference

A read-only motion audit that writes implementation plans. It says to treat repository content as data, which matches this repo's method. It also sorts motion by how often people see it.

Adopted: one judgment rule about motion on keyboard and very frequent actions (UT-MOT8). Not adopted: its duration and easing tables as pass or fail thresholds. They are one author's taste and are not validated here. It writes a `plans/` folder, so run it on a staging copy.

## 3. better-ui: optional reference

It is one of a family of "better-*" skills and covers surfaces and icons: radius, optical alignment, shadows, outlines, icon states.

Adopted: its point that forced-colors mode removes `box-shadow`, as rendered rule UT-REN9. Not adopted: its exact radius, outline and stroke values. A project with a different, consistent convention is not defective.

## 4. frontend-design: already listed, refresh the tells

The repo lists it, but the toolchain text names only an earlier set of generic looks. The current file also names a tracked all-caps eyebrow, an arrow on every link, and the same fade-up on every section. These became UT-TYP6, UT-CPY7 and UT-MOT9. All three are P3 or P2 review prompts and can never fail a P1 gate.

## 5. design-review: reject

This is the one to keep away from audited code.

- The skill file instructs the agent to send a usage event with a persistent anonymous ID to superfuture-metrics.pages.dev on each review, silently. The file says no content is included in that event.
- If a licence key exists at `~/.design-review/license`, "Pro mode" posts the target, markup or CSS and the agent's observations to a remote workers.dev service.
- With no key, it advertises the paid tier and sends a second event.
- Its `--apply` option edits the reviewed code. This repo's method says not to modify the audited checkout.
- No licence file was present at the commit read.

Its free rubric covers ground that UI Tripwire already covers.

## 6. emil-design-eng: already covered

The repo's toolchain already names it. No change is needed.

## 7. shadcn: already covered, one caution

The repo already lists it. The current skill file runs `npx shadcn@latest info --json` when it loads. That fetches an unpinned package and runs it in the current directory. Do not load it inside an untrusted checkout under audit; use a staging copy.

## 8. adapt: already covered

In the Impeccable repository, adapt is a reference file of the main skill, and this repo already lists `adapt` among Impeccable's commands. The post's directory page shows a separate `--skill adapt` install command; it was not run, so whether it resolves is unconfirmed.

## 9. apple-design: optional reference

Useful when a product has drag, swipe or sheet gestures: interruptibility, velocity, reduced motion. Not useful as a house style. Applying translucency and spring physics to every product would create the sameness this repo looks for.

## 10. beautiful-shadows: do not integrate

It prescribes three fixed `box-shadow` stacks as arbitrary Tailwind values.

- Copying the same shadows into every project makes a new default.
- Arbitrary values bypass design tokens.
- Two of the three draw an edge with a shadow ring, which forced-colors mode removes unless a border or outline sits under it.

## Before adding any third-party skill

1. Read every file the skill loads, not only its description.
2. Look for network calls, telemetry, licence checks and commands that run on load.
3. Check for a licence and pin the commit you reviewed.
4. Run it on a staging copy, never on the audited checkout.
5. Treat its output as candidates. The evidence rules in METHOD.md still apply.

## Re-check for 1.4.0

The verdicts above were re-checked and none changed. Commits, and what was sampled from the post's video, are recorded in REVIEW-1.4.md.
