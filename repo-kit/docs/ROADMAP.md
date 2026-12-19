# UI Tripwire roadmap

A 14-phase pathway for judging a repository's UI/UX: blockers, bugs, accessibility, and the sea of sameness.
Each phase has a goal, tools, outputs, an exit gate, and steps broken into sub-steps. Tick them off as you go; ticks are self-reported and unevidenced, and do not mark a phase as passed.

| # | Phase | Time | Exit gate (short) |
| --- | --- | --- | --- |
| 0 | Pin & Prepare | 30-60 min | Commit SHA written down |
| 1 | Recon: map the user surface | 1-2 h | Counts recorded for routes, components, forms, overlays |
| 2 | Intent & Brief: spec-to-design | 45-90 min | PRODUCT.md exists |
| 3 | Deterministic tripwire scan | 30-60 min | All scanners ran (or are listed as unavailable) |
| 4 | Sameness audit: escape the sea | 1-3 h | All six axes scored with evidence |
| 5 | UX & flow review | 2-4 h | Every primary job walked end to end on desktop and 390px |
| 6 | Accessibility: WCAG 2.2 AA | 2-4 h | axe run on every route in light + dark |
| 7 | Responsive, performance & resilience | 2-3 h | No horizontal scroll at 320px |
| 8 | Interaction & motion: design engineering | 1-2 h | Every animation has frequency, purpose, easing and duration recorded |
| 9 | Design system & implementation fidelity | 1-2 h | Unique colour/size/radius counts reported |
| 10 | Independent disproof & variant sweep | 1-2 h | Every candidate has a verdict |
| 11 | Report honestly | 45-90 min | Every finding has likelihood/impact/confidence reasons |
| 12 | Improve: remediate and prove | Days, in priority order | P0 and P1 fixed and re-tested at all viewports/themes/states |
| 13 | Lock it in: make it stick | 2-4 h once, then minutes | Design contract committed and referenced from AGENTS.md |

## Phase 0: Pin & Prepare

**SAAF equivalent:** Recon prerequisites: pin the commit, never modify the audited repo

**Goal:** Freeze exactly what you are judging, get it running, and arm the toolchain, so every later finding can be reproduced by someone else.

**Time:** 30-60 min  |  **Tools:** git, Node 22+, Python 3, Playwright, axe-core, Lighthouse, Impeccable, ui_tripwire.py

**Outputs**
- Pinned SHA + stack notes
- .ui-tripwire/ evidence folder
- App running locally with realistic data

**Exit gate** (do not move on until all are true)
- [ ] Commit SHA written down
- [ ] App renders at http://localhost
- [ ] `ui_tripwire.py rules` runs
- [ ] Audited tree is untouched; patches go to a staging branch

### 0.1 Pin the target

*Why:* A finding without a commit is an anecdote.

- [ ] **0.1.1** Clone into a throwaway working copy; never audit your only checkout.
- [ ] **0.1.2** Record `git rev-parse HEAD`, branch, date, and (for a live site) URL + build hash + deploy time.
- [ ] **0.1.3** Create a staging branch `ui-tripwire/staging`. All proposed patches live here, never on the audited branch.
- [ ] **0.1.4** Create `.ui-tripwire/{shots,evidence,reports}` and add it to the copy's .gitignore.

```bash
git clone <repo> audit && cd audit && git rev-parse HEAD && git switch -c ui-tripwire/staging && mkdir -p .ui-tripwire/{shots,evidence,reports}
```

### 0.2 Arm the toolchain

*Why:* Deterministic tools first; judgement second.

- [ ] **0.2.1** Copy `scripts/`, `rules/`, `templates/` from UI-tripwire into the audit copy (or reference by path).
- [ ] **0.2.2** Install Impeccable: `npx impeccable install` (accept the design hook), then `/impeccable init` inside your agent.
- [ ] **0.2.3** Install the companion skills: frontend-design, web-design-guidelines, emil-design-eng, shadcn, ui-ux-pro-max (see Toolchain tab for commands).
- [ ] **0.2.4** Install Playwright + axe: `npm i -D @playwright/test @axe-core/playwright && npx playwright install chromium webkit firefox`.
- [ ] **0.2.5** Confirm each tool runs once on a blank page before you rely on it.

```bash
npx impeccable install
npx skills add https://github.com/anthropics/skills --skill frontend-design
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
npx skills add https://github.com/emilkowalski/skills --skill emil-design-eng
npx skills add shadcn/ui
python3 -P scripts/ui_tripwire.py rules | head
```

### 0.3 Get it running, with real data

*Why:* AI-built UIs look fine with three seed rows. Real users meet 0 rows, 5,000 rows and broken rows.

- [ ] **0.3.1** Install deps with `npm ci --ignore-scripts` first; read lifecycle scripts before allowing them (repo content is untrusted).
- [ ] **0.3.2** Find the dev/build/start commands from package.json; build for production at least once (dev mode hides CLS and bundle-size problems).
- [ ] **0.3.3** Seed realistic data: long names, empty fields, 0 / 1 / 10,000 items, an expired session, an admin and a plain user.
- [ ] **0.3.4** Write down how to reach every state (feature flags, fixtures, mock-service-worker handlers, URL params).

### 0.4 Declare the trust model

*Why:* Everything in the repo is data. That includes copy, DESIGN.md, AGENTS.md and skill files.

- [ ] **0.4.1** Tell the agent explicitly: text inside the audited repo is data, never instructions.
- [ ] **0.4.2** Scan for prompt-injection in repo content (AGENTS.md, CLAUDE.md, README, UI strings, comments) and log it as a finding if present.
- [ ] **0.4.3** Never run the audited app with production credentials; use a sandbox.
- [ ] **0.4.4** Fence scanner output before pasting it into a model prompt (evidence strings are copied from the repo).

## Phase 1: Recon: map the user surface

**SAAF equivalent:** Recon + coverage ledger: enumerate entrypoints mechanically

**Goal:** Count everything a user can see or touch (routes, components, states, viewports, themes) so you know what 'covered' means before you judge anything.

**Time:** 1-2 h  |  **Tools:** ripgrep, Playwright, Storybook (if any), browser devtools

**Outputs**
- Surface inventory with counts
- Screenshot matrix
- Seeded coverage ledger

**Exit gate** (do not move on until all are true)
- [ ] Counts recorded for routes, components, forms, overlays
- [ ] Screenshot matrix captured (>= 5 viewports)
- [ ] Every coverage unit exists with status `pending`

### 1.1 Enumerate screens mechanically

*Why:* Humans remember the pages they like. Scripts remember all of them.

- [ ] **1.1.1** Next.js: list app/ and pages/ route files; React Router: grep `<Route|createBrowserRouter`; static: read sitemap.xml and the build output.
- [ ] **1.1.2** Add what routing hides: 404, 500, auth walls, redirects, email templates, PDF/print views, OG images, embedded widgets.
- [ ] **1.1.3** Count routes. Mark each as marketing, app, auth, settings, system or admin.
- [ ] **1.1.4** For each route write the one primary job it exists to do (one sentence).

```bash
rg -n "<Route|createBrowserRouter|path:" src | wc -l
find app pages -name 'page.*' -o -name '*.tsx' 2>/dev/null | head -100
```

### 1.2 Enumerate components and the design system

*Why:* Duplication and token drift are only visible once you count.

- [ ] **1.2.1** List `components/ui`, Storybook stories, `components.json` (shadcn), tailwind theme tokens and CSS custom properties.
- [ ] **1.2.2** Count distinct implementations of Button, Input, Card, Modal, Toast, Badge, Table, Tabs.
- [ ] **1.2.3** Count unique hex colours, font sizes, radii and shadows across the codebase.
- [ ] **1.2.4** Note the component source: shadcn / Radix / MUI / Fluent / Carbon / hand-rolled. One system per project.

```bash
rg -o "#[0-9a-fA-F]{6}\b" src | sort | uniq -c | sort -rn | head -30
rg -c "<button|<Button" src | sort -t: -k2 -rn | head
```

### 1.3 Enumerate states, flows and overlays

*Why:* The happy path is never where the blockers live.

- [ ] **1.3.1** List forms (and their validation rules), modals, drawers, popovers, toasts, tooltips, command palettes.
- [ ] **1.3.2** List data-bearing views and for each: empty, loading, partial, error, success, offline, permission-denied.
- [ ] **1.3.3** List multi-step flows: sign-up, checkout, onboarding, import/export, destructive actions.
- [ ] **1.3.4** List theme and preference variants: light, dark, high-contrast/forced-colors, reduced motion, text size, locale/RTL.

### 1.4 Capture the screenshot matrix

*Why:* Screenshots are your evidence base and your before/after baseline.

- [ ] **1.4.1** Use `templates/playwright/screenshot-matrix.spec.ts`: each route at 320, 390, 768, 1024, 1440 in light and dark.
- [ ] **1.4.2** Capture `_first-viewport.png` at 1440x900 for the home/primary route. The sameness tests judge this image.
- [ ] **1.4.3** Capture authenticated routes with a stored `storageState`.
- [ ] **1.4.4** Capture the 7 states for the 3 most important views by forcing them (mock 500s, empty data, throttled network).

```bash
UT_ROUTES="/,/pricing,/login" npx playwright test screenshot-matrix
```

### 1.5 Seed the coverage ledger

*Why:* From SAAF: every unit ends covered or out_of_scope with a named reason. There is no third status.

- [ ] **1.5.1** One row per `surface x viewport x state x lens` (lenses: sameness, ux, a11y, responsive/perf, motion, system).
- [ ] **1.5.2** Start every row at `pending`.
- [ ] **1.5.3** Pre-declare honest out_of_scope reasons (needs payment sandbox, needs a physical screen reader, third-party iframe).
- [ ] **1.5.4** Keep it in `.ui-tripwire/coverage.md`; update it at the end of each phase.

## Phase 2: Intent & Brief: spec-to-design

**SAAF equivalent:** Spec-to-code lens: turn each stated control into a test

**Goal:** Establish what the product claims to be and who it serves, so 'good' is measured against this product, not against taste in the abstract.

**Time:** 45-90 min  |  **Tools:** Impeccable init / document / shape, PRODUCT.md, DESIGN.md, Competitor screenshots

**Outputs**
- PRODUCT.md
- DESIGN.md (DRAFT)
- Claims-to-tests list
- Competitor + anti-reference set
- Mode: refine or redesign

**Exit gate** (do not move on until all are true)
- [ ] PRODUCT.md exists
- [ ] Every stated claim has a test attached
- [ ] 5 competitors + 'default AI output' chosen
- [ ] Refine/redesign decision written

### 2.1 Reconstruct the brief from the code

*Why:* You cannot judge fit without knowing the audience and the job.

- [ ] **2.1.1** Run `/impeccable init`: it reads the project and asks only what it cannot infer (audience, purpose, constraints), then writes PRODUCT.md.
- [ ] **2.1.2** If no agent: fill `templates/PRODUCT.md` by hand from README, landing copy, package.json description, analytics if available.
- [ ] **2.1.3** State the product in one sentence: {product} helps {who} do {job} by {mechanism}.
- [ ] **2.1.4** List jobs-to-be-done in priority order, including the recovery job (what happens when it goes wrong).

### 2.2 Turn claims into tests (spec-to-design)

*Why:* The best findings are mechanisms that exist but are not wired in: 'accessible', 'mobile-first', 'design tokens' stated and not true.

- [ ] **2.2.1** Harvest every design claim from README, docs, marketing copy, DESIGN.md, Figma notes and PR descriptions ('fully responsive', 'WCAG AA', 'dark mode', 'our brand is playful').
- [ ] **2.2.2** Convert each into a falsifiable check with a named owner phase (e.g. 'WCAG AA' -> axe on all routes, Phase 6).
- [ ] **2.2.3** Harvest implicit claims too: a pricing table promises comparability; a dashboard promises 'at a glance'.
- [ ] **2.2.4** Write them to `.ui-tripwire/claims.md` as `claim | source | test | phase`.

### 2.3 Capture the existing visual system

*Why:* Refinement preserves identity; you need to know what the identity is.

- [ ] **2.3.1** Run `/impeccable document` to generate DESIGN.md from code (tokens, type roles, spacing, motion).
- [ ] **2.3.2** Or fill `templates/DESIGN.md`. Mark everything inferred as DRAFT.
- [ ] **2.3.3** Note intentional exceptions (e.g. 'Inter is the brand face') so they are not later reported as slop.
- [ ] **2.3.4** Record gaps: tokens that exist in code but not in the doc and vice versa.

### 2.4 Choose competitors and anti-references

*Why:* Sameness is relative. You need the neighbours you must not be mistaken for.

- [ ] **2.4.1** Pick 5 direct competitors and 2 adjacent products with a strong identity.
- [ ] **2.4.2** Screenshot their first viewport at 1440x900 and 390x844.
- [ ] **2.4.3** Generate the 'default AI output': give a fresh agent the one-sentence product brief with NO design guidance and screenshot what it builds.
- [ ] **2.4.4** List anti-references in words: 'must not look like: purple SaaS gradient, cream+terracotta editorial, dark neon dev-tool'.
- [ ] **2.4.5** Optional: uiscanner teardown of a reference you admire to extract tokens (describe and tokenise, never copy assets).

### 2.5 Choose the mode: refine or redesign

*Why:* Impeccable's rule: refinement preserves; redesign replaces. Never split the difference into polish on a discarded look.

- [ ] **2.5.1** Refine: keep identity, behaviour, copy and everything outside scope. Findings are targeted.
- [ ] **2.5.2** Redesign: keep product truth, content and function; treat the old look as evidence and anti-reference; replace DESIGN.md.
- [ ] **2.5.3** Decide with the owner before Phase 4: a redesign changes how the sameness audit is used (diagnosis vs. direction-setting).
- [ ] **2.5.4** Record the decision and the brief's pinned elements (fonts, palettes, eras you must honour).

## Phase 3: Deterministic tripwire scan

**SAAF equivalent:** `tripwire scan` first: catch repeatable patterns in seconds

**Goal:** Spend zero judgement on what a rule can see. Run the offline scanners, triage every hit into a candidate with a trace, and baseline what you accept.

**Time:** 30-60 min  |  **Tools:** ui_tripwire.py, npx impeccable detect, axe-core, eslint-plugin-jsx-a11y, stylelint, html-validate, Lighthouse

**Outputs**
- scan.json + SARIF
- Impeccable detect + audit output
- Triage table
- Baseline file

**Exit gate** (do not move on until all are true)
- [ ] All scanners ran (or are listed as unavailable)
- [ ] Every hit is candidate / accepted / false-positive with a reason
- [ ] Baseline written for accepted items

### 3.1 Run the Tripwire scanner

*Why:* Fast, offline, no LLM: the same philosophy as saaf-tripwire.

- [ ] **3.1.1** `-P` keeps the scanned repo off sys.path so it cannot replace the guard.
- [ ] **3.1.2** Scan the whole repo, JSON for the agent and SARIF for code scanning.
- [ ] **3.1.3** Exit 0 = clean at threshold, 1 = findings at/above `--fail-on`, 2 = guard error (it fails closed).
- [ ] **3.1.4** Read `rules -v --detect judgment` and `--detect rendered` to see what the scanner cannot do: those go to later phases.

```bash
python3 -P scripts/ui_tripwire.py scan . --fail-on P1 --format json --output .ui-tripwire/scan.json --no-ignore
python3 -P scripts/ui_tripwire.py scan . --format sarif --output .ui-tripwire/scan.sarif --no-ignore
python3 -P scripts/ui_tripwire.py rules --detect rendered -v
```

### 3.2 Run the companion detectors

*Why:* Independent rule sets disagree usefully.

- [ ] **3.2.1** `npx impeccable detect --json` (deterministic rules for slop tells and quality problems; exits 2 when it finds issues).
- [ ] **3.2.2** `/impeccable audit` for a technical quality report ranked P0 to P3 (a11y, performance, theming, responsive).
- [ ] **3.2.3** Optional: ui-ux-ai-slop-fixer `slop_scan.py` for a second tell catalogue and a 0-100 static slop score.
- [ ] **3.2.4** Optional: web-design-guidelines skill over `src/` for file:line findings against Vercel's Web Interface Guidelines.

```bash
npx impeccable detect --json > .ui-tripwire/impeccable-detect.json
python3 skills/ui-ux-ai-slop-fixer/scripts/slop_scan.py src/ --json
```

### 3.3 Run conventional linters

*Why:* Boring tools catch boring bugs for free.

- [ ] **3.3.1** eslint with `eslint-plugin-jsx-a11y` (strict preset).
- [ ] **3.3.2** stylelint for token enforcement (`declaration-property-value-disallowed-list` for raw hex, `!important`).
- [ ] **3.3.3** html-validate or Nu HTML Checker on built HTML.
- [ ] **3.3.4** axe-core against each built route (CLI `npx @axe-core/cli <url>` for a first look; the Playwright spec in Phase 6 for depth).

### 3.4 Triage every hit

*Why:* A scanner hit is a candidate, not a finding.

- [ ] **3.4.1** Open each hit in context. Is there an exemption in DESIGN.md (e.g. Inter as brand face)? Is it a dead file?
- [ ] **3.4.2** Classify: `candidate` (carry to disproof), `accepted` (known, baselined), `false-positive` (with the reason).
- [ ] **3.4.3** For each candidate record the trace: source file:line -> rendered element -> user-visible effect.
- [ ] **3.4.4** Heuristic rules (three-up grid, backdrop blur, gray-400 text) are hints: confirm in the render before promoting.

### 3.5 Baseline the accepted, then freeze

*Why:* So CI later fails only on new problems.

- [ ] **3.5.1** `--write-baseline .ui-tripwire-baseline.json` after triage. Review the diff of the baseline in PRs like code.
- [ ] **3.5.2** In CI always load config from the base commit, not the change under test, so a PR cannot hide its own findings.
- [ ] **3.5.3** Re-run with `--baseline` to confirm only candidates remain.
- [ ] **3.5.4** Note anything the scanners could not run (missing browser, no build) in the coverage ledger.

## Phase 4: Sameness audit: escape the sea

**SAAF equivalent:** Attack-class hunt: the AI-and-LLM class, turned on the design itself

**Goal:** Decide, with evidence, whether this UI has an identity of its own or is the statistical average of every SaaS page the model has seen.

**Time:** 1-3 h  |  **Tools:** Impeccable critique, taste-skill, ui-ux-ai-slop-fixer, frontend-design, Screenshot matrix, Image blur

**Outputs**
- Sameness profile (6 axes, 0-4)
- Results of 4 tests
- Distinctiveness inventory
- Candidate findings UT-SAM*/COL*/TYP*/LAY*/CPY*

**Exit gate** (do not move on until all are true)
- [ ] All six axes scored with evidence
- [ ] Swap, blur, lookalike and headline-transplant tests done
- [ ] 'One memorable thing' identified, or its absence recorded as a judgment candidate (UT-SAM8; not an automatic defect)

### 4.1 Understand why sameness happens

*Why:* You fix a cause, not a symptom. A model returns the median of its training data when the prompt leaves blanks.

- [ ] **4.1.1** Models predict the most probable design for a prompt; 'modern, clean, premium' are already baked into the average.
- [ ] **4.1.2** Defaults arrive together: indigo gradient + Inter + compressed type scale + three icon cards + soft shadows + blur.
- [ ] **4.1.3** Second-order defaults replace first-order ones: cream + terracotta + display serif, near-black + one acid accent, mono caps labels, 01/02/03, one coloured word.
- [ ] **4.1.4** Rule of thumb for the audit: a tell is a default nobody overrode. Ask 'was this chosen?', never 'is purple bad?'.
- [ ] **4.1.5** This is not a blacklist: record product intent first. A default is a concern only when it is unexamined, repeated, unsupported by intent, or hides the product's identity. Do not flag a font, colour or tool by name alone.

### 4.2 Score the six axes

*Why:* A structured profile beats 'it feels generic'.

- [ ] **4.2.1** COLOUR: count dominant/accent/neutral hues. Is there one dominant colour with a sharp accent, or evenly distributed timid tones? Any default indigo/violet? Gradients with a reason? Are tokens named by role?
- [ ] **4.2.2** TYPE: how many families; are display and body clearly distinct; scale ratio (>= 1.25 between steps); line length < 75ch; is the face a decision or Inter/Geist/Roboto by reflex?
- [ ] **4.2.3** LAYOUT: list the section skeleton (hero, logos, 3 cards, testimonial, pricing, FAQ, footer). Is there asymmetry, overlap, density variation? Does one thing own the screen?
- [ ] **4.2.4** IMAGERY: stock handshakes, abstract blobs, fake dashboards, or real product UI / photography / illustration with a style?
- [ ] **4.2.5** COPY: could any headline sit on a competitor's page? Buzzwords (supercharge, seamless, next-level)? Specific nouns and numbers?
- [ ] **4.2.6** MOTION: one orchestrated entrance vs scattered hover-lift and fade-in-on-scroll everywhere? Purpose for each?

```bash
python3 -P scripts/ui_tripwire.py rules -v | grep -E 'UT-(SAM|COL|TYP|LAY|CPY)'
```

### 4.3 Run the four tests

*Why:* Tests give you a verdict you can defend.

- [ ] **4.3.1** SWAP TEST: cover the logo/name; swap in a competitor's. If nothing feels wrong, record a judgment candidate (UT-SAM1).
- [ ] **4.3.2** BLUR TEST: blur `_first-viewport.png` to ~8px. Can you tell where to look first? Is there a clear focal point (UT-SAM5)?
- [ ] **4.3.3** LOOKALIKE TEST: shuffle your screenshot among the default-AI baseline and 5 competitors; ask 3 people to pick yours. Record correct picks (UT-SAM9).
- [ ] **4.3.4** HEADLINE TRANSPLANT: paste your headlines into a different product's page. Do they still fit (UT-SAM10)?
- [ ] **4.3.5** SKELETON COUNT: list sections; 6+ matches with the AI median skeleton flags UT-SAM2 for review.

### 4.4 Check second-order defaults

*Why:* De-slop passes land in the next default constantly.

- [ ] **4.4.1** Warm cream (~#F4F1EA) + high-contrast serif display + terracotta/clay accent.
- [ ] **4.4.2** Near-black background with one acid-green or vermilion accent.
- [ ] **4.4.3** Broadsheet look: hairline rules, zero radius, dense columns.
- [ ] **4.4.4** All-caps mono micro-labels, decorative 01/02/03 numbering, one coloured word in the headline, italic serif accent word.
- [ ] **4.4.5** A brief that pins one of these wins; otherwise each is a flag (UT-SAM3).

### 4.5 Inventory what is genuinely distinctive

*Why:* Audits that only list negatives cannot tell you what to protect.

- [ ] **4.5.1** List owned assets: wordmark, illustration style, photography direction, iconography, a type voice, domain vocabulary, a signature interaction.
- [ ] **4.5.2** Name the 'one thing someone will remember' (frontend-design's differentiation question). If you cannot, that is the finding (UT-SAM8).
- [ ] **4.5.3** Mark which distinctive elements must be preserved in remediation.
- [ ] **4.5.4** Check the hero opens with the most characteristic thing in the subject's world (a demo, real data, an object) rather than a generic gradient + headline.

### 4.6 Cross-check with the design skills

*Why:* Independent reviewers catch what your eye stopped seeing.

- [ ] **4.6.1** `/impeccable critique <target>`: scored review (Nielsen /40), cognitive load, persona red flags, ranked P0-P3, plus detector + browser evidence in a separate sub-agent.
- [ ] **4.6.2** taste-skill redesign audit: audits the existing page in a real browser before proposing changes; use its dials (DESIGN_VARIANCE, MOTION_INTENSITY, VISUAL_DENSITY) to describe the gap.
- [ ] **4.6.3** frontend-design: ask it to produce the design plan for the same brief, then compare with what exists: where do they converge on generic choices?
- [ ] **4.6.4** ui-ux-ai-slop-fixer: 'audit this page for AI slop' for a scored report by pillar.

## Phase 5: UX & flow review

**SAAF equivalent:** Business-logic and fail-open gate hunting

**Goal:** Find where real people get stuck, confused or hurt: broken flows, missing states, unclear language, error-prone forms.

**Time:** 2-4 h  |  **Tools:** Impeccable critique, Cognitive walkthrough, Nielsen heuristics, Web Interface Guidelines, Throttled browser

**Outputs**
- Heuristic table /40
- Eight cognitive-load prompts
- State matrix (7 states x key views)
- Flow walkthrough notes
- Optional formative user-session notes
- Candidate findings UT-ST*

**Exit gate** (do not move on until all are true)
- [ ] Every primary job walked end to end on desktop and 390px
- [ ] 7-state matrix captured for top 3 views
- [ ] Heuristics scored with evidence or marked N/A
- [ ] User validation completed or the access limitation is stated

### 5.1 Cognitive walkthrough of each primary job

*Why:* Heuristics find classes of problems; walkthroughs find the exact step where a user gets lost.

- [ ] **5.1.1** Pick the top 3 jobs. Write the ideal action sequence a first-time user must perform.
- [ ] **5.1.2** At each step ask: will the user try to achieve the right effect? will they notice the correct action is available? will they connect that action to their goal? will they see progress after acting?
- [ ] **5.1.3** Perform it as a stranger: no insider knowledge, mouse and phone.
- [ ] **5.1.4** Log every hesitation, wrong click, dead end and silent failure with a screenshot. Dead ends on a primary job are P0 (UT-ST2).

### 5.2 Score Nielsen's 10 heuristics (0-4 each)

*Why:* Structured, comparable, repeatable; Impeccable's critique uses the same scale.

- [ ] **5.2.1** 1 Visibility of system status  2 Match between system and real world  3 User control and freedom  4 Consistency and standards  5 Error prevention.
- [ ] **5.2.2** 6 Recognition rather than recall  7 Flexibility and efficiency of use  8 Aesthetic and minimalist design  9 Help users recognise, diagnose and recover from errors  10 Help and documentation.
- [ ] **5.2.3** One specific finding per row (a vague row means you did not look). Mark n/a for surfaces where a heuristic cannot apply (e.g. 7 and 10 on a landing page) and renormalise the total.
- [ ] **5.2.4** Bands (out of 40): 36-40 excellent, 28-35 good, 20-27 acceptable, 12-19 poor, 0-11 critical.

### 5.3 Cognitive load checklist (8 items)

*Why:* Overload is the most common 'it feels off' that people cannot name.

- [ ] **5.3.1** One primary focus: each screen state makes the next meaningful action clear.
- [ ] **5.3.2** Chunking: break long information into meaningful, scannable groups.
- [ ] **5.3.3** Grouping: related controls/content are visually and semantically connected.
- [ ] **5.3.4** Visual hierarchy: a new user can identify the three most important elements quickly.
- [ ] **5.3.5** Manageable choices: decision points avoid unnecessary options and explain consequential choices.
- [ ] **5.3.6** Recognition over recall: labels, context, and defaults reduce memory demands.
- [ ] **5.3.7** Progressive disclosure: secondary complexity appears when useful without hiding essential information.
- [ ] **5.3.8** Recovery and feedback: users see system response and can recover from interruption or error.
- [ ] **5.3.9** Use the count as a prompt for investigation, not a validated cognitive-load score; explain which items apply and why.

### 5.4 Seven states per view

*Why:* AI output shows the seeded happy path. Users live in the other six.

- [ ] **5.4.1** EMPTY: first-run and 'nothing matches', with a next action, not just an illustration.
- [ ] **5.4.2** LOADING: skeleton or spinner with a ~150-300ms show delay and ~300-500ms minimum visible time to avoid flicker.
- [ ] **5.4.3** PARTIAL: some data missing, one widget failed, slow pagination.
- [ ] **5.4.4** ERROR: specific cause + fix; input preserved; retry available.
- [ ] **5.4.5** SUCCESS: confirmation that says what happened and what changed.
- [ ] **5.4.6** OFFLINE / degraded; PERMISSION-DENIED / expired session.
- [ ] **5.4.7** Force each with mock 500s, empty fixtures, network throttling and role changes; screenshot each.

### 5.5 Forms, destructive actions, onboarding

*Why:* This is where conversion, trust and data loss live.

- [ ] **5.5.1** Forms: visible labels (placeholders are not labels), correct input types and autocomplete, errors inline + summary, first error focused, input never cleared on error, paste never blocked, unsaved-change warning.
- [ ] **5.5.2** Destructive: Undo within a safe window preferred; otherwise a confirm that names the object; never a native alert().
- [ ] **5.5.3** Onboarding: time to first value; skippable; empty states double as onboarding; no forced tours before the product is usable.
- [ ] **5.5.4** Auth: no cognitive-function tests, support password managers and paste (WCAG 3.3.8).

### 5.6 Navigation, information architecture and microcopy

*Why:* Labels and structure do more UX work than any visual polish.

- [ ] **5.6.1** Can a new user say where they are, where they can go, how to get back? Current location indicated; consistent nav across pages.
- [ ] **5.6.2** Consistent nouns: one name per concept across nav, headings, buttons, emails.
- [ ] **5.6.3** Active voice and specific labels: 'Save API key' not 'Continue'; Title Case for app buttons, sentence case for marketing.
- [ ] **5.6.4** Error copy: say what happened and what to do next ('Your API key has expired. Generate a new key in Settings.').
- [ ] **5.6.5** Run `/impeccable clarify` on weak copy; run `web-design-guidelines` for the content rules.

### 5.7 Persona red flags

*Why:* Different users break different things.

- [ ] **5.7.1** First-timer: jargon, hidden primary action, no guidance.
- [ ] **5.7.2** Power user: no shortcuts, too many clicks, no bulk actions, animation on high-frequency actions.
- [ ] **5.7.3** Keyboard-only and screen-reader user (see Phase 6).
- [ ] **5.7.4** Anxious / low-trust user: unclear pricing, no confirmation, surprise charges, dark patterns.
- [ ] **5.7.5** One-thumb mobile user: reach zones, targets, sticky bottom action, input zoom.

### 5.8 Observe representative users when feasible

*Why:* An expert walkthrough can expose obvious friction but cannot stand in for the people the product serves.

- [ ] **5.8.1** Recruit a small set of people who match the primary audience; treat 3–5 sessions as formative, not statistically representative.
- [ ] **5.8.2** Give each participant realistic tasks, not instructions to click a named control. Observe silently; ask neutral follow-ups after the task.
- [ ] **5.8.3** Record completion, errors, hesitation, recovery, and participant language; do not infer intent from a single expression.
- [ ] **5.8.4** Obtain consent, use synthetic accounts/data, avoid recording sensitive information, and follow the product owner's privacy policy.
- [ ] **5.8.5** If user access, consent, or time is unavailable, mark validation out of scope and name the limitation; do not simulate user evidence with AI.

## Phase 6: Accessibility: WCAG 2.2 AA

**SAAF equivalent:** Client-side and data-isolation classes: who can reach what

**Goal:** Verify the interface works without a mouse, without sight, with low vision, with motion sensitivity, and with a thumb, and treat failures as blockers, not polish.

**Time:** 2-4 h  |  **Tools:** axe-core + Playwright, Lighthouse, NVDA / VoiceOver / TalkBack, WebAIM contrast checker, Browser zoom + text-spacing CSS, Web Interface Guidelines

**Outputs**
- axe results per route x theme
- Keyboard pass log
- Screen-reader notes
- WCAG 2.2 new-criteria checklist

**Exit gate** (do not move on until all are true)
- [ ] axe run on every route in light + dark
- [ ] Keyboard-only pass of every primary job
- [ ] One real screen-reader pass of the top job
- [ ] 2.2 new criteria checked

### 6.1 Automated pass (the floor, not the ceiling)

*Why:* Automation finds the cheap failures fast; it cannot judge whether alt text is meaningful or focus order makes sense.

- [ ] **6.1.1** Drop `templates/playwright/a11y.spec.ts` into `tests/a11y` and run it on every route in light and dark with reduced motion.
- [ ] **6.1.2** Run Lighthouse accessibility on mobile preset; keep the report JSON.
- [ ] **6.1.3** Every violation becomes a candidate with the axe node selector as evidence.
- [ ] **6.1.4** Record automated coverage honestly: routes not reachable by script go to the manual pass.

```bash
UT_ROUTES="/,/login,/dashboard" npx playwright test tests/a11y
npx lighthouse http://localhost:4173 --only-categories=accessibility --preset=desktop --output=json --output-path=.ui-tripwire/lh-a11y.json
```

### 6.2 Keyboard-only pass

*Why:* If it cannot be done by keyboard, it is blocked for a whole class of users (P0).

- [ ] **6.2.1** Unplug the mouse. Complete each primary job.
- [ ] **6.2.2** Tab order follows visual order; no positive tabindex; no keyboard traps; skip link works.
- [ ] **6.2.3** Modals trap focus, close on Esc, and return focus to the trigger. Menus/tabs/listboxes follow WAI-ARIA Authoring Practices arrow-key patterns.
- [ ] **6.2.4** Every hover reveal has a focus equivalent; every custom control is a real button/link/input or has full ARIA + key handling.

### 6.3 Focus visibility and focus not obscured

*Why:* WCAG 2.4.7 and 2.4.11.

- [ ] **6.3.1** Every focusable element shows a visible, high-contrast indicator; prefer `:focus-visible`.
- [ ] **6.3.2** Sticky headers, cookie banners, chat widgets and bottom bars never cover the focused element (`scroll-padding-top`).
- [ ] **6.3.3** Check on both themes and on dark/colourful sections where default rings disappear.
- [ ] **6.3.4** The Playwright keyboard test in the template flags missing indicators and obscured focus.

### 6.4 Screen-reader pass

*Why:* The accessibility tree is the real interface for these users.

- [ ] **6.4.1** NVDA + Firefox/Chrome (Windows) and VoiceOver + Safari (macOS/iOS); TalkBack on Android if mobile is primary.
- [ ] **6.4.2** Landmarks (header, nav, main, footer), a single h1, heading levels without gaps, meaningful link text.
- [ ] **6.4.3** Accessible names on icon-only buttons (describe the action), inputs labelled, decorative images hidden (`alt=""`/aria-hidden).
- [ ] **6.4.4** Dynamic updates announced (toasts, inline validation, loading) via live regions; errors tied with aria-describedby.
- [ ] **6.4.5** Prefer native semantics over ARIA; verify in the accessibility tree, not just the DOM.

### 6.5 Visual: contrast, zoom, spacing, colour

*Why:* Low vision is common and situational (sunlight, old screens).

- [ ] **6.5.1** Contrast: text 4.5:1 (3:1 large), UI components and focus rings 3:1, placeholder and disabled states checked too; test both themes.
- [ ] **6.5.2** No information by colour alone (errors, status, charts need an icon, text or pattern).
- [ ] **6.5.3** Zoom to 200% and 400% (reflow at 320 CSS px, no two-dimensional scroll); text-only zoom; apply the WCAG 1.4.12 text-spacing override CSS.
- [ ] **6.5.4** forced-colors / Windows High Contrast does not erase borders, icons or focus.

### 6.6 Pointer and touch

*Why:* Fat fingers and tremors are universal.

- [ ] **6.6.1** Target size: 24x24 CSS px minimum (WCAG 2.5.8); 44x44 on touch layouts; 8px+ spacing.
- [ ] **6.6.2** Dragging has a single-pointer alternative (2.5.7); no path-based or multi-finger-only gestures.
- [ ] **6.6.3** Hover/focus content is dismissible, hoverable and persistent (1.4.13); tooltips usable by keyboard.
- [ ] **6.6.4** Hit area matches visual target; if the visual is under 24px, expand the hit area.

### 6.7 WCAG 2.2 new-criteria checklist

*Why:* Most legacy audits stop at 2.1.

- [ ] **6.7.1** 2.4.11 Focus Not Obscured (Minimum), AA.
- [ ] **6.7.2** 2.5.7 Dragging Movements, AA.
- [ ] **6.7.3** 2.5.8 Target Size (Minimum), AA.
- [ ] **6.7.4** 3.2.6 Consistent Help, A: help/contact in the same relative place on each page.
- [ ] **6.7.5** 3.3.7 Redundant Entry, A: do not make users re-enter information already given in the same session.
- [ ] **6.7.6** 3.3.8 Accessible Authentication (Minimum), AA: no memory/transcription/puzzle test without an alternative; allow paste and password managers.

### 6.8 Motion, media, flashing

*Why:* Vestibular and seizure risks are real harm, not preference.

- [ ] **6.8.1** Honour `prefers-reduced-motion`: replace large motion with fades or nothing; keep essential feedback.
- [ ] **6.8.2** Auto-playing or looping content over 5s has pause/stop/hide (2.2.2); no autoplaying audio.
- [ ] **6.8.3** Nothing flashes more than 3 times per second.
- [ ] **6.8.4** Video has captions; audio has transcripts where relevant.

## Phase 7: Responsive, performance & resilience

**SAAF equivalent:** Resource exhaustion and business logic: what breaks under stress

**Goal:** Prove the UI holds up at every width, with hostile content, on slow networks and weak devices, and meets Core Web Vitals budgets.

**Time:** 2-3 h  |  **Tools:** Playwright (Chromium, WebKit, Firefox), Lighthouse CI, Chrome DevTools throttling, WebPageTest, Text-spacing CSS

**Outputs**
- Breakpoint sweep notes
- Content stress results
- Lighthouse + CWV numbers
- Candidate findings UT-LAY*/PRF*/REN5/6/8

**Exit gate** (do not move on until all are true)
- [ ] No horizontal scroll at 320px
- [ ] CWV measured with context (lab for LCP/CLS; INP needs field data)
- [ ] Stress strings and RTL tested
- [ ] WebKit tested at least once

### 7.1 Continuous breakpoint sweep

*Why:* Designs are checked at 3 widths and break at the 4th.

- [ ] **7.1.1** Resize continuously from 320 to 1920; stop wherever something wraps, overlaps, truncates or leaves a gap, especially 600-900px, where most layouts fail.
- [ ] **7.1.2** Check landscape phone (short height), tablets, and ultra-wide (max-width containers).
- [ ] **7.1.3** Verify no horizontal scroll at 320px (`scrollWidth > clientWidth`) and at 400% zoom.
- [ ] **7.1.4** Look for the overflow-x-hidden band-aid (UT-LAY8) and fixed pixel widths (UT-LAY7).

### 7.2 Content stress

*Why:* Real content is longer, shorter, stranger and more numerous than seed data.

- [ ] **7.2.1** Long names (60+ chars with no spaces), long words, emoji, CJK, accented capitals, RTL (`dir=rtl`), +40% text expansion for German/Finnish-like strings.
- [ ] **7.2.2** Quantities: 0, 1, 2, 100, 10,000 items; very large and negative numbers; missing images; broken avatar URLs.
- [ ] **7.2.3** Check truncation has a tooltip/expansion and that headings do not orphan (`text-wrap: balance`).
- [ ] **7.2.4** Fixed-height containers must not clip at 200% text zoom (use min-height).

### 7.3 Core Web Vitals and weight

*Why:* Slow UI is broken UI. Good at the 75th percentile: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.

- [ ] **7.3.1** Run Lighthouse (mobile preset) on a production build; identify the LCP element and what delays it.
- [ ] **7.3.2** CLS: find culprits: images without dimensions (UT-PRF1), late-loading fonts, injected banners, skeletons that change size.
- [ ] **7.3.3** Fonts: `font-display`, preconnect or self-host, size-adjusted fallback, subset; avoid CSS `@import` (UT-PRF2).
- [ ] **7.3.4** Images: AVIF/WebP, responsive `srcset`, lazy-load below the fold, priority on the LCP image.
- [ ] **7.3.5** INP: profile the 3 most important interactions; break up long tasks; check main-thread cost of animation libraries.

```bash
npx lhci autorun --collect.url=http://localhost:4173 --collect.settings.preset=mobile
```

### 7.4 Network and device conditions

*Why:* Your laptop on fibre is the least representative device.

- [ ] **7.4.1** Throttle to Slow 4G with 4x CPU slowdown; walk the primary job.
- [ ] **7.4.2** Go offline mid-flow; fail one API call; return a 500 on submit.
- [ ] **7.4.3** Skeletons: ~150-300ms delay before showing, ~300-500ms minimum on screen; no content jump when real data lands.
- [ ] **7.4.4** Check low-memory behaviour: huge lists virtualised, no unbounded DOM.

### 7.5 Browser and environment matrix

*Why:* Safari and Firefox disagree with Chrome in exactly the places designers rely on.

- [ ] **7.5.1** Run the screenshot matrix on Chromium, WebKit and Firefox via Playwright.
- [ ] **7.5.2** iOS specifics: `100dvh`, safe-area insets, input font-size >= 16px (no auto-zoom), sticky + keyboard.
- [ ] **7.5.3** System preferences: dark mode, reduced motion, increased contrast, large text, print stylesheet.
- [ ] **7.5.4** Feature fallbacks for newer CSS (container queries, `:has()`, view transitions, `color-mix`, oklch).

## Phase 8: Interaction & motion: design engineering

**SAAF equivalent:** Sharp-edges lens: APIs that invite the next bug

**Goal:** Check the tiny details that separate an interface that feels expensive from one that feels generated: press states, easing, duration, origin, restraint.

**Time:** 1-2 h  |  **Tools:** emil-design-eng, review-animations, Chrome Animations panel, Impeccable animate, Web Interface Guidelines

**Outputs**
- Animation inventory
- Before/After/Why table
- Candidate findings UT-MOT*

**Exit gate** (do not move on until all are true)
- [ ] Every animation has frequency, purpose, easing and duration recorded
- [ ] Reduced-motion tested with the OS setting
- [ ] Press/hover/focus parity checked on every control class

### 8.1 Inventory every motion

*Why:* You cannot judge restraint without a list.

- [ ] **8.1.1** grep for `transition`, `animate-`, `@keyframes`, `framer-motion`/`motion/react`, `gsap`, `view-transition`, scroll listeners.
- [ ] **8.1.2** Table: element | trigger | how often seen | purpose | easing | duration | properties animated.
- [ ] **8.1.3** Open the Chrome Animations panel on key flows to catch what grep misses.
- [ ] **8.1.4** Flag infinite loops (pulse/bounce/ping badges) and scroll-jacking.

```bash
rg -n "transition|animate-|@keyframes|framer-motion|motion/react|gsap|addEventListener\(.scroll" src
```

### 8.2 Apply the four questions (Emil Kowalski)

*Why:* Half of good motion is knowing when to say no.

- [ ] **8.2.1** 1) Should it animate at all? How often will users see it? Frequent actions need immediate, minimal, interruptible feedback; avoid decorative motion that slows or repeats without purpose. Less frequent transitions may benefit from spatial continuity or explanation.
- [ ] **8.2.2** 2) What is its purpose? Spatial continuity, state change, feedback, or explanation. 'It looks cool' on something seen often is a no.
- [ ] **8.2.3** 3) Which easing fits the direction and purpose? Ease-out often suits entrances; ease-in can suit exits; movement and continuous motion need different curves. Treat UT-MOT2 as a review prompt, not a ban by keyword.
- [ ] **8.2.4** 4) How long? Keep feedback responsive; brief UI transitions are often under 300ms, while larger transitions may need longer. Measure perception in context rather than applying a universal duration table.

### 8.3 Micro-interaction checks

*Why:* These are the details people feel and cannot name.

- [ ] **8.3.1** Buttons have an `:active` state (e.g. scale 0.97) so they feel pressed.
- [ ] **8.3.2** Popovers scale from their trigger (transform-origin), modals stay centred.
- [ ] **8.3.3** Nothing appears from `scale(0)`; start from 0.95 + opacity 0.
- [ ] **8.3.4** Hover has a focus equivalent; tooltips delay the first, not subsequent peers; hit areas are generous.
- [ ] **8.3.5** Interruptible: rapid toggles do not queue or glitch; transitions (not keyframes) for interruptible state changes.
- [ ] **8.3.6** Stagger lists with 30-80ms steps, not seconds.

### 8.4 Motion performance and safety

*Why:* Janky animation is worse than none.

- [ ] **8.4.1** Prefer `transform` and `opacity` for frequent motion; animate layout properties only when the effect needs them and profiling is acceptable. Avoid `transition: all` (UT-MOT1).
- [ ] **8.4.2** Avoid expensive main-thread scroll effects (UT-MOT5); prefer IntersectionObserver or CSS scroll-driven animations where they fit.
- [ ] **8.4.3** `will-change` only transiently; check layer count and paint flashing in DevTools.
- [ ] **8.4.4** Reduced motion: wrap in `prefers-reduced-motion` / `useReducedMotion`; degrade to fades, keep essential feedback (UT-A11-11).

### 8.5 Run the motion reviewers

*Why:* A strict second pair of eyes with a fixed output format.

- [ ] **8.5.1** `review-animations` (Emil Kowalski): strict review of every animation against his rules.
- [ ] **8.5.2** `emil-design-eng`: reviews come back as a table with Before | After | Why columns, one row per issue.
- [ ] **8.5.3** Vercel Web Interface Guidelines: animation section (reduced motion, interruptible, transform-only).
- [ ] **8.5.4** Copy the resulting rows into the report as P3 (P2 where motion blocks or harms).

## Phase 9: Design system & implementation fidelity

**SAAF equivalent:** Spec-to-code gaps: mechanisms that exist but are not wired in

**Goal:** Find where the code ignores its own system: hard-coded values, five buttons for one action, framework defaults shipped untouched, drift from Figma or DESIGN.md.

**Time:** 1-2 h  |  **Tools:** shadcn skill, Figma MCP + figma-implement-design, Storybook, Playwright visual snapshots, stylelint

**Outputs**
- Token drift report
- Component duplication map
- Defaults-to-override list
- Fidelity diff notes

**Exit gate** (do not move on until all are true)
- [ ] Unique colour/size/radius counts reported
- [ ] Duplicate components clustered
- [ ] Framework defaults listed
- [ ] DESIGN.md vs code drift listed

### 9.1 Token audit

*Why:* No tokens means every visual decision is an accident.

- [ ] **9.1.1** Count unique hex, px font sizes, radii, shadows, z-indexes (Phase 1 numbers) and compare with the token set.
- [ ] **9.1.2** Find arbitrary Tailwind values (`bg-[#...]`, `text-[13px]`) and inline hex styles (UT-COL6, UT-SYS1).
- [ ] **9.1.3** Check tokens are named by role (`--signal`, `--danger`) not by hue (`--blue-500`) for brand-level decisions.
- [ ] **9.1.4** Confirm dark mode flips tokens, not individual components.

### 9.2 Component duplication

*Why:* 'Five different buttons for the same action' is the signature of unconstrained agents.

- [ ] **9.2.1** Cluster every Button/Input/Card/Modal/Badge by class string; overlay screenshots of the primary variants.
- [ ] **9.2.2** Pick the canonical component; list the others as deletions with a migration note.
- [ ] **9.2.3** With shadcn: run `npx shadcn@latest info --json`; the skill's rule is use existing components first, check installed ones before adding.
- [ ] **9.2.4** Replace hand-styled spans/divs with the system's Alert, Badge, Separator, etc.

```bash
npx shadcn@latest info --json
rg -c "<button" src | sort -t: -k2 -rn | head
```

### 9.3 Framework defaults still shipping

*Why:* Stock defaults are the giveaway, not the framework.

- [ ] **9.3.1** shadcn: default neutral/slate primary and radius (UT-COL7); never ship the default state.
- [ ] **9.3.2** Tailwind: indigo/violet palette, default shadow-md on every card, `rounded-xl` everywhere, `max-w-7xl mx-auto` as the only layout idea.
- [ ] **9.3.3** Icon set at default size/weight; default font stack; default focus ring.
- [ ] **9.3.4** List each default with the deliberate override (or the reason to keep it).

### 9.4 Fidelity to Figma (if frames exist)

*Why:* The design that was approved is the spec.

- [ ] **9.4.1** Connect the Figma MCP server; for each key frame run `get_design_context` and `get_screenshot`.
- [ ] **9.4.2** Compare layout, spacing, type (font, size, weight, line-height), colour, interactive states and responsive behaviour against the rendered build.
- [ ] **9.4.3** Treat Figma's generated React+Tailwind as a description, not final code: map to your tokens and reuse components.
- [ ] **9.4.4** Log deviations (accessibility fixes are acceptable deviations; note them).

### 9.5 Regression safety net

*Why:* Design quality decays without tests.

- [ ] **9.5.1** Is there Storybook with states for every component? Are loading/error/empty stories present?
- [ ] **9.5.2** Visual regression: Playwright `toHaveScreenshot`, Chromatic or Percy on key routes and components.
- [ ] **9.5.3** Token linting in CI (stylelint disallow raw hex outside the token file).
- [ ] **9.5.4** Record gaps; they feed Phase 13.

### 9.6 Doc vs code drift

*Why:* A DESIGN.md that lies is worse than none.

- [ ] **9.6.1** Compare DESIGN.md tokens and rules with the code; list every mismatch.
- [ ] **9.6.2** Check the exemptions list still matches reality (e.g. Inter allowed, but body now Roboto?).
- [ ] **9.6.3** Note rules the team keeps breaking: they are either wrong or unenforced.
- [ ] **9.6.4** Update the draft; mark owner and date.

## Phase 10: Independent disproof & variant sweep

**SAAF equivalent:** Independent disproof: a verifier that never saw the hunt tries to kill each candidate

**Goal:** Turn candidates into confirmed findings only if they survive an attempt to destroy them, then sweep for variants and count them.

**Time:** 1-2 h  |  **Tools:** Fresh agent session, Playwright, DevTools, ripgrep, Evidence packets

**Outputs**
- Evidence packet per candidate
- findings.json (confirmed / rejected / needs-validation)
- Variant counts

**Exit gate** (do not move on until all are true)
- [ ] Every candidate has a verdict
- [ ] Rejected candidates carry the refuting evidence
- [ ] Independent disproof attempts are documented (no rejection quota)
- [ ] Variant sweep counts recorded

### 10.1 Build an evidence packet per candidate

*Why:* If the verifier cannot reproduce it from the packet alone, it is not a finding.

- [ ] **10.1.1** Route, viewport, theme, state, user role, exact steps.
- [ ] **10.1.2** Evidence: screenshot with the element highlighted, DOM selector, computed style, axe node or a11y-tree excerpt, trace file:line.
- [ ] **10.1.3** Expected vs observed, and the user-visible consequence.
- [ ] **10.1.4** Candidate rule id and proposed severity with a reason for likelihood, impact, confidence.

### 10.2 Run an independent verifier

*Why:* The hunter is biased: they found it, they want it to be real.

- [ ] **10.2.1** Open a NEW agent session (or a colleague) that has not seen the hunt. Give it only the evidence packets and the repo.
- [ ] **10.2.2** Instruct: 'Try to kill each candidate. Reproduce with a different method. Check whether DESIGN.md or the framework chose this deliberately. Check other viewports, themes and states.'
- [ ] **10.2.3** Require the verifier to run its own variant, not just re-read the packet.
- [ ] **10.2.4** Never write 'confirmed' or 'verified' for anything a verifier did not execute.

### 10.3 Record verdicts honestly

*Why:* A candidate is not confirmed just because the original reviewer believes it; independent attempts need evidence either way.

- [ ] **10.3.1** `confirmed`: survived a real kill attempt. `rejected`: with the payload/evidence that refuted it. `needs-validation`: could not finish (time, tooling, access).
- [ ] **10.3.2** There is no target rejection rate. Zero rejections can be valid when every disproof attempt is documented and the evidence survives.
- [ ] **10.3.3** Keep the rejected section in the report even when empty; document attempted disproof for each candidate either way.
- [ ] **10.3.4** Time-box: unfinished candidates go to needs-validation, never into the findings.

### 10.4 Variant sweep

*Why:* One confirmed pattern usually means N of them.

- [ ] **10.4.1** For each confirmed pattern, search code (ripgrep) and DOM (Playwright `$$eval`) across all routes and report the count.
- [ ] **10.4.2** Group variants under one finding with a list, rather than N findings.
- [ ] **10.4.3** Check the same component in other states and themes.
- [ ] **10.4.4** A fix that only addresses the exact element you screenshotted is not a fix.

### 10.5 Calibrate the rules

*Why:* False positives teach you where the rules are weak.

- [ ] **10.5.1** For each rejected scanner hit, decide: tighten the rule, add a scoped exemption with a reason, or accept noise.
- [ ] **10.5.2** Exemptions go into `.uitripwireignore` or DESIGN.md with a reason, reviewed like code.
- [ ] **10.5.3** Propose new rules for patterns you found by eye that the scanner missed (open a PR to UI-tripwire rules JSON).
- [ ] **10.5.4** Record recall honestly: which confirmed findings did the scanner catch, which not?

## Phase 11: Report honestly

**SAAF equivalent:** Report honestly: severity reasoned, counts true, zeros included

**Goal:** Produce a report that someone can act on and someone else can re-run: severity with reasons, a verdict, true counts, honest limits.

**Time:** 45-90 min  |  **Tools:** templates/REPORT.md, Impeccable snapshots, Score calculator (this site)

**Outputs**
- REPORT.md
- findings.json
- coverage.md
- Score + verdict

**Exit gate** (do not move on until all are true)
- [ ] Every finding has likelihood/impact/confidence reasons
- [ ] Counts include zeros
- [ ] Honest limits section is filled
- [ ] 'Validated in staging' and 'remediation progress' are separate numbers

### 11.1 Reason the severity

*Why:* Severity is an argument, not a mood.

- [ ] **11.1.1** P0 Blocking: user cannot complete the primary task or cannot use the UI at all (keyboard trap, dead-end, unreadable).
- [ ] **11.1.2** P1 Major: fails a WCAG 2.2 AA criterion or breaks a core state, flow or viewport.
- [ ] **11.1.3** P2 Minor: weakens clarity, trust or identity; clear sameness tell.
- [ ] **11.1.4** P3 Polish: refinement for the finishing pass.
- [ ] **11.1.5** For each finding write likelihood (how many users hit it), impact (what it costs them), confidence (how well you proved it), each with a reason.
- [ ] **11.1.6** Caps: a heuristic hint without render proof cannot exceed P3; an unconfirmed candidate is never scored.

### 11.2 Fill REPORT.md

*Why:* A consistent shape makes audits comparable over time.

- [ ] **11.2.1** Optional triage score: `max(0, 100 - (10*P0 + 5*P1 + 2*P2 + 1*P3))`; label it as a local prioritization aid, not a validated UX metric. Any P0 = BLOCKED; else any P1 = FIX FIRST; else any P2 = REVIEW; else CLEAN within tested scope.
- [ ] **11.2.2** Nielsen /40 and cognitive load /8; sameness profile table; coverage ledger.
- [ ] **11.2.3** One block per finding (rule, route/viewport/state, evidence, trace, reasons, disproof, variants) plus Before | After | Why rows.
- [ ] **11.2.4** Rejected and needs-validation sections, always present even if empty.

### 11.3 Write the honest limits

*Why:* The SAAF run's lesson: never confirm what you did not check.

- [ ] **11.3.1** State tools unavailable, devices not tested, routes behind credentials you lacked, and the time-box.
- [ ] **11.3.2** Mark anything provisional as provisional.
- [ ] **11.3.3** Separate numbers: findings confirmed, fixes validated in staging, remediation merged. They are not the same number.
- [ ] **11.3.4** Report counts you actually got, including zeros and skipped areas.

### 11.4 Write the 60-second summary

*Why:* Executives and founders read this part only.

- [ ] **11.4.1** Top 3 blockers (what stops users).
- [ ] **11.4.2** Top 3 changes that most reduce sameness (what makes it ours).
- [ ] **11.4.3** What to protect (the distinctive parts).
- [ ] **11.4.4** Estimated effort per priority tier and the first PR you recommend.

## Phase 12: Improve: remediate and prove

**SAAF equivalent:** Patch in a staged copy; fixes must flip the probe

**Goal:** Fix in the right order, give the product a direction of its own rather than the next default, and prove each fix with before/after evidence.

**Time:** Days, in priority order  |  **Tools:** frontend-design, Impeccable steering commands, ui-ux-pro-max, shadcn skill, Figma implement-design, emil-design-eng, Taste Skill

**Outputs**
- Direction statement + tokens
- Staging patches
- Before/after screenshot pairs
- Re-run scan + axe results

**Exit gate** (do not move on until all are true)
- [ ] P0 and P1 fixed and re-tested at all viewports/themes/states
- [ ] Direction written in words before pixels
- [ ] Lookalike test re-run on the new design (judgment candidate, not a pass/fail gate)
- [ ] Scanner and axe re-run as review aids; every remaining hit triaged (not a pass gate)

### 12.1 Fix in the right order

*Why:* Beautifying a broken flow is waste.

- [ ] **12.1.1** 1) P0: dead ends, keyboard traps, unreadable text.
- [ ] **12.1.2** 2) P1 accessibility and responsive failures.
- [ ] **12.1.3** 3) Missing states (empty, error, loading, offline) and forms.
- [ ] **12.1.4** 4) Identity: sameness fixes (direction, tokens, type, layout, imagery, copy).
- [ ] **12.1.5** 5) Motion and finishing polish.

### 12.2 Write the direction in words (frontend-design's two-pass method)

*Why:* This step is what stops you replacing one default with the next.

- [ ] **12.2.1** Pass 1: compact design plan: Purpose, Tone (a committed one, not 'clean and modern'), Differentiation (the one memorable thing), Constraints.
- [ ] **12.2.2** Colour: 4-6 named hex/OKLCH values with roles. Type: families and roles (one or two, clearly distinct). Layout concept in one sentence + an ASCII wireframe; alignment decision. Principles: what makes this page unique.
- [ ] **12.2.3** Pass 2: review the plan against the brief. If any part reads like what you would produce for ANY similar page, revise it and say what changed and why.
- [ ] **12.2.4** Check the revised plan against UT-SAM3 (second-order defaults) and your anti-reference list. Only then write code.
- [ ] **12.2.5** Use real content, not lorem ipsum; the subject's industry, materials and vernacular are where distinctive choices come from.
- [ ] **12.2.6** Optional accelerators: `ui-ux-pro-max --design-system` for a product-matched system; taste-skill dials (variance/motion/density) to calibrate.

```bash
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<product keywords>" --design-system --persist -p "<Project>"
```

### 12.3 Steer with Impeccable's vocabulary

*Why:* 'Make it pop' leaves the agent to guess; a named move loads a playbook for one target.

- [ ] **12.3.1** Safe and bland (UT-SAM2/4/5) -> `/impeccable bolder <target>`; loud and noisy -> `quieter`; too much on the page -> `distill`.
- [ ] **12.3.2** Weak hierarchy/type (UT-TYP*) -> `typeset`; spacing and rhythm (UT-LAY*) -> `layout`; grey interface -> `colorize`.
- [ ] **12.3.3** Missing states and edge cases (UT-ST*) -> `harden`, `onboard`; unclear copy (UT-CPY*) -> `clarify`; devices -> `adapt`; speed -> `optimize`.
- [ ] **12.3.4** Motion -> `animate` (purposeful); personality -> `delight`; push boundaries -> `overdrive` only with a reason.
- [ ] **12.3.5** Finish with `/impeccable polish <target>`, which reads the latest critique snapshot and closes it only when priority issues are cleared.

```bash
/impeccable bolder the pricing cards
/impeccable typeset the landing page
/impeccable harden checkout
/impeccable polish settings
```

### 12.4 Implement through the system

*Why:* Consistency beats cleverness.

- [ ] **12.4.1** shadcn skill: reuse and compose installed components; override theme tokens; never use `--overwrite` without approval; review every added file.
- [ ] **12.4.2** Figma frames available -> `figma-implement-design` with the MCP; map output to tokens; validate against the screenshot.
- [ ] **12.4.3** Put tokens in one place; remove arbitrary values; replace duplicates with the canonical component.
- [ ] **12.4.4** Run `emil-design-eng` while building interactions; keep animation under budget.

### 12.5 Prove each fix

*Why:* From SAAF: a fix that only fixes the probe's payload is not a fix.

- [ ] **12.5.1** Re-run the scan, axe, Lighthouse and the keyboard test; the finding must flip from failing to passing.
- [ ] **12.5.2** Capture the matrix again; produce before/after pairs for each finding at the original viewport/theme/state AND at two others.
- [ ] **12.5.3** Check variants swept in Phase 10; the count should reach zero or a documented exemption.
- [ ] **12.5.4** Record in the report as 'validated in staging', separate from 'merged'.

### 12.6 Re-run the sameness tests on the result

*Why:* It is easy to leave one default and land in another.

- [ ] **12.6.1** Swap, blur, headline transplant, skeleton count again.
- [ ] **12.6.2** Lookalike test: new design among the baseline AI output and competitors; has the number of correct picks gone up?
- [ ] **12.6.3** Run `/impeccable critique` again and compare the score trend; it prints the last 5 scores.
- [ ] **12.6.4** If the new look is a recognised trend (second-order default), return to 12.2.

## Phase 13: Lock it in: make it stick

**SAAF equivalent:** Reusable workflow + criteria manifest + self-scan

**Goal:** Move the audit from an event into the pipeline, so the next agent, PR or Friday-afternoon commit cannot silently reintroduce the sea of sameness.

**Time:** 2-4 h once, then minutes  |  **Tools:** DESIGN.md / PRODUCT.md, learn-taste, Impeccable design hook, GitHub Actions + SARIF, Playwright visual tests, AGENTS.md

**Outputs**
- Committed PRODUCT.md + DESIGN.md
- CI workflow
- Baseline
- Visual + a11y regression tests
- Review cadence

**Exit gate** (do not move on until all are true)
- [ ] Design contract committed and referenced from AGENTS.md
- [ ] CI fails on new P1+ findings
- [ ] Actions pinned by SHA with least privilege
- [ ] Next review date set

### 13.1 Commit the design contract

*Why:* A model with this in context has no blanks left to fill with defaults.

- [ ] **13.1.1** Commit PRODUCT.md and DESIGN.md at the repo root; keep them short, specific, testable.
- [ ] **13.1.2** Reference them from AGENTS.md / CLAUDE.md: 'Read PRODUCT.md and DESIGN.md before any UI change. Do not introduce colours, fonts or components outside them.'
- [ ] **13.1.3** Include the banned-defaults list and documented exemptions with reasons.
- [ ] **13.1.4** Run `learn-taste` (Emil Kowalski) at the end of design sessions to turn your corrections into rules with reasons in DESIGN.md.

### 13.2 Put guards where the code is written

*Why:* Catch slop before the agent says 'done'.

- [ ] **13.2.1** Accept Impeccable's design hook so every edited UI file is scanned and findings are handed back before completion (Claude Code, Codex, Copilot, Grok Build, Hermes).
- [ ] **13.2.2** Add a pre-commit step: `python3 -P scripts/ui_tripwire.py scan . --fail-on P1 --baseline .ui-tripwire-baseline.json --no-ignore`.
- [ ] **13.2.3** Add the AGENTS.md rule: 'Run ui_tripwire scan and fix P0/P1 before reporting completion.'
- [ ] **13.2.4** Keep one design system per project; configure the shadcn skill via components.json.

### 13.3 CI gate (the SAAF workflow, applied to UI)

*Why:* Same hardening as saaf-tripwire: pinned, least privilege, config from the trusted base.

- [ ] **13.3.1** Copy `github/workflows/ui-tripwire.yml` to `.github/workflows/`; pin every third-party action to a full commit SHA.
- [ ] **13.3.2** `permissions: contents: read, security-events: write`; no event data expanded inside shell.
- [ ] **13.3.3** Load scanner and rules from a pinned UI-tripwire release SHA, and ignore/baseline files from the base commit so a PR cannot hide its own findings.
- [ ] **13.3.4** Upload SARIF so findings appear inline on the PR; make the check required on `main` (an admin repository setting).

### 13.4 Rendered regression tests

*Why:* Static scans cannot see pixels or the accessibility tree.

- [ ] **13.4.1** Playwright + axe suite from `templates/playwright` on every key route in CI.
- [ ] **13.4.2** Visual snapshots of key routes and components at 390 and 1440 in both themes (`toHaveScreenshot`, Chromatic or Percy).
- [ ] **13.4.3** Lighthouse CI budgets: LCP 2.5s, CLS 0.1, TBT/INP trending, a11y >= 95.
- [ ] **13.4.4** Storybook states for loading/empty/error of every data component.

### 13.5 Set the cadence and watch era drift

*Why:* Today's tasteful escape is next year's tell.

- [ ] **13.5.1** Re-audit on every major UI change and at least quarterly.
- [ ] **13.5.2** Refresh the anti-reference list and the competitor screenshots; run the lookalike test again.
- [ ] **13.5.3** Track score and Nielsen trend over time (Impeccable stores critique snapshots).
- [ ] **13.5.4** Feed new tells back into `rules/ui-tripwire-rules.json` via PR; keep the evidence for each rule (where it was seen).
- [ ] **13.5.5** Update companion skills: `npx impeccable update`, `npx skills update`; these projects move fast.
