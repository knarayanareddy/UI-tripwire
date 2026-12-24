# Rule catalogue

Generated from `rules/ui-tripwire-rules.json`. The file has 80 rules: 52 static candidates, 10 rendered checks, and 18 judgment checks. Each entry has a stable ID, severity, detection mode, category, basis, basis note, rationale, suggested fix, and optional notes and references.

Schema v3 has four basis values: `accessibility-standard`, `published-guidance`, `tool-heuristic` and `author-judgment`. `basis_note` states the limit of each rule's claim. Schema v2 fields remain: `applies_when`, `min_reviewers` (2) and the shared outcome vocabulary (`pass`, `fail`, `inconclusive`, `not_tested`).

Rule IDs are stable historical identifiers. The `UT-A11` prefix does not mean every such rule checks an accessibility criterion: `UT-A11-8` is responsive, and `UT-A11-11`, `UT-A11-12` and `UT-A11-13` are motion or state prompts. The `category` field is authoritative.

## Detection modes

- **Static:** the Python CLI compiles the rule pattern and scans supported source and style files. A match is a candidate only; inspect code and rendered behavior. Regex cannot understand a framework's full semantics, computed styles, or dynamic content.
- **Rendered:** browser-dependent checks. The catalogue describes the check; the Python CLI does not run it. Use the roadmap's browser tests, axe, measurements, and manual validation. axe checks a subset of WCAG 2.2: its only WCAG 2.2 AA rule (target-size) is off by default, so target size needs a separate browser check. Incomplete axe results need human review. An axe pass is not a conformance audit.
- **Judgment:** needs reasoned review (often screenshots, product context and task observation). Do not auto-fail a build on an opinion.

The interactive handbook's paste-in scanner is a convenience for source snippets. It does not implement the CLI's repository walking, ignores, baseline, SARIF output, or all project-scoped semantics. Use the Python CLI for repo-wide scans.

## Rule basis

- **Accessibility standard (`accessibility-standard`):** Names a WCAG 2.2 success criterion. A hit is still a candidate; confirm the failure in context and check the criterion's exceptions.
- **Published guidance (`published-guidance`):** Rests on published web guidance or platform heuristics. It is not a WCAG failure by itself.
- **Tool heuristic (`tool-heuristic`):** Borrowed from another tool's checklist. A hit is a review prompt, not evidence of a defect.
- **Author judgement (`author-judgment`):** This project's own heuristic or convention. It is not externally validated and it is not a measurement.

## Full catalogue

| ID | Default severity | Mode | Category | Basis | Rule |
| --- | --- | --- | --- | --- | --- |
| `UT-COL1` | P2 | static | color | Tool heuristic | AI-purple default primary |
| `UT-COL2` | P2 | static | color | Tool heuristic | Purple-to-blue gradient |
| `UT-COL3` | P2 | static | color | Tool heuristic | Gradient-clipped heading text |
| `UT-COL4` | P3 | static | color | Tool heuristic | Unprompted neon glow |
| `UT-COL5` | P2 | static | color | Accessibility standard | Low-contrast grey text utility |
| `UT-COL6` | P3 | static | system | Tool heuristic | Arbitrary hex in utility class (token bypass) |
| `UT-COL7` | P2 | static | system | Tool heuristic | Default shadcn theme untouched |
| `UT-TYP1` | P2 | static | typography | Tool heuristic | Default sans-serif stack |
| `UT-TYP2` | P2 | static | typography | Tool heuristic | Tiny text (under 12px) |
| `UT-TYP3` | P1 | static | a11y | Accessibility standard | Browser zoom disabled |
| `UT-TYP4` | P3 | static | performance | Published guidance | @font-face without font-display |
| `UT-TYP5` | P2 | judgment | typography | Author judgement | Compressed type scale |
| `UT-TYP6` | P3 | static | typography | Tool heuristic | Tracked uppercase eyebrow label |
| `UT-LAY1` | P3 | static | layout | Tool heuristic | Three-up equal card grid |
| `UT-LAY2` | P3 | static | layout | Tool heuristic | Icon-in-rounded-square tile |
| `UT-LAY3` | P3 | static | layout | Tool heuristic | Glassmorphism / backdrop blur |
| `UT-LAY4` | P3 | static | layout | Tool heuristic | Oversized corner radius |
| `UT-LAY5` | P3 | static | responsive | Tool heuristic | 100vh / h-screen layout |
| `UT-LAY6` | P3 | static | system | Tool heuristic | z-index arms race |
| `UT-LAY7` | P3 | static | responsive | Accessibility standard | Fixed pixel width on layout |
| `UT-LAY8` | P3 | static | responsive | Tool heuristic | Overflow-x hidden band-aid |
| `UT-A11-1` | P1 | static | a11y | Accessibility standard | Focus outline removed with no replacement |
| `UT-A11-2` | P1 | static | a11y | Accessibility standard | Image without alt |
| `UT-A11-3` | P1 | static | a11y | Accessibility standard | Click handler on non-interactive element |
| `UT-A11-4` | P1 | static | a11y | Accessibility standard | Icon-only button without accessible name |
| `UT-A11-5` | P2 | static | a11y | Accessibility standard | Positive tabindex |
| `UT-A11-6` | P2 | static | a11y | Accessibility standard | Paste blocked on an input |
| `UT-A11-7` | P1 | static | a11y | Accessibility standard | <html> without lang |
| `UT-A11-8` | P1 | static | responsive | Tool heuristic | Missing viewport meta |
| `UT-A11-9` | P2 | static | a11y | Accessibility standard | Placeholder used as the only label |
| `UT-A11-10` | P2 | static | a11y | Accessibility standard | Hover-only reveal |
| `UT-A11-11` | P2 | static | motion | Accessibility standard | Motion with no reduced-motion handling anywhere |
| `UT-A11-12` | P2 | static | states | Tool heuristic | Dead link (href="#") |
| `UT-A11-13` | P3 | static | states | Tool heuristic | Native alert/confirm dialogs |
| `UT-A11-14` | P2 | static | a11y | Accessibility standard | Autoplay video without controls |
| `UT-MOT1` | P3 | static | motion | Tool heuristic | transition: all |
| `UT-MOT2` | P3 | static | motion | Tool heuristic | ease-in on UI motion |
| `UT-MOT3` | P3 | static | motion | Tool heuristic | Looping decorative animation |
| `UT-MOT4` | P3 | static | motion | Tool heuristic | Entrance from scale(0) |
| `UT-MOT5` | P3 | static | motion | Tool heuristic | Scroll listener driving UI |
| `UT-MOT6` | P3 | static | motion | Tool heuristic | Slow UI transition |
| `UT-MOT7` | P3 | rendered | motion | Tool heuristic | No press feedback on controls |
| `UT-MOT8` | P2 | judgment | motion | Tool heuristic | Animation on keyboard or very frequent actions |
| `UT-MOT9` | P3 | judgment | motion | Tool heuristic | Same entrance animation on every section |
| `UT-CPY1` | P3 | static | copy | Tool heuristic | Buzzword filler copy |
| `UT-CPY2` | P2 | static | copy | Tool heuristic | Placeholder content shipped |
| `UT-CPY3` | P3 | static | sameness | Tool heuristic | Emoji used as icons |
| `UT-CPY4` | P3 | static | copy | Tool heuristic | Generic button labels |
| `UT-CPY5` | P2 | static | copy | Tool heuristic | Unverifiable social proof |
| `UT-CPY6` | P3 | static | states | Tool heuristic | Generic error copy |
| `UT-CPY7` | P3 | static | copy | Tool heuristic | Arrow appended to link or button text |
| `UT-PRF1` | P2 | static | performance | Published guidance | Image without dimensions |
| `UT-PRF2` | P3 | static | performance | Published guidance | Render-blocking font @import |
| `UT-SYS1` | P3 | static | system | Tool heuristic | Inline style with hard-coded colour |
| `UT-SYS2` | P3 | static | system | Tool heuristic | Raw palette utilities instead of semantic tokens |
| `UT-SYS3` | P3 | static | system | Tool heuristic | !important |
| `UT-SYS4` | P2 | judgment | system | Tool heuristic | Duplicate component implementations |
| `UT-SAM1` | P2 | judgment | sameness | Author judgement | Swap test fails |
| `UT-SAM2` | P2 | judgment | sameness | Author judgement | AI median skeleton |
| `UT-SAM3` | P2 | judgment | sameness | Author judgement | Second-order default look |
| `UT-SAM4` | P2 | judgment | sameness | Author judgement | Centered hero + pill badge + dual CTA |
| `UT-SAM5` | P2 | judgment | sameness | Author judgement | No focal point / equal-weight sections |
| `UT-SAM6` | P2 | judgment | sameness | Author judgement | Generic imagery |
| `UT-SAM7` | P2 | judgment | sameness | Author judgement | Template dashboard |
| `UT-SAM8` | P2 | judgment | sameness | Author judgement | No owned identity assets |
| `UT-SAM9` | P2 | judgment | sameness | Author judgement | Lookalike test fails |
| `UT-SAM10` | P2 | judgment | sameness | Author judgement | Interchangeable brand voice |
| `UT-REN1` | P1 | rendered | a11y | Accessibility standard | Contrast failures (rendered) |
| `UT-REN2` | P1 | rendered | a11y | Accessibility standard | Target size too small |
| `UT-REN3` | P0 | rendered | a11y | Accessibility standard | Keyboard trap or unreachable primary action |
| `UT-REN4` | P1 | rendered | a11y | Accessibility standard | Focus obscured by sticky UI |
| `UT-REN5` | P1 | rendered | responsive | Accessibility standard | Horizontal scroll at 320px / 400% zoom |
| `UT-REN6` | P1 | rendered | performance | Published guidance | Core Web Vitals over budget |
| `UT-REN7` | P2 | rendered | a11y | Accessibility standard | Heading structure broken |
| `UT-REN8` | P2 | rendered | responsive | Accessibility standard | Text resize/spacing breaks layout |
| `UT-REN9` | P2 | rendered | a11y | Published guidance | Edge or focus ring drawn only with box-shadow |
| `UT-ST1` | P1 | judgment | states | Tool heuristic | Missing empty / loading / error states |
| `UT-ST2` | P0 | judgment | states | Published guidance | Primary task dead-ends |
| `UT-ST3` | P1 | judgment | states | Published guidance | Destructive action without confirm or undo |
| `UT-ST4` | P1 | judgment | states | Accessibility standard | Forms lose or hide errors |

## Rule details

### `UT-COL1` AI-purple default primary

- **Severity:** P2 Minor | **Detect:** static | **Category:** color
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable, taste-skill, unslop-ui). A hit is a review prompt, not evidence of a defect.
- **Why:** Indigo/violet is the Tailwind default the model has seen most. It reads as 'nobody chose this'.
- **Fix:** Pick a brand hue tied to the product's world; define it once as a token (OKLCH) and delete the default.
- **Seen in:** Impeccable, taste-skill, unslop-ui

### `UT-COL2` Purple-to-blue gradient

- **Severity:** P2 Minor | **Detect:** static | **Category:** color
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable, ui-ux-ai-slop-fixer, anti-ai-detection). A hit is a review prompt, not evidence of a defect.
- **Why:** The single most recognisable AI-generated tell: a violet-to-blue gradient on hero or primary button.
- **Fix:** Use a solid brand colour. If a gradient is truly needed, one restrained, same-hue gradient with a stated reason.
- **Seen in:** Impeccable, ui-ux-ai-slop-fixer, anti-ai-detection

### `UT-COL3` Gradient-clipped heading text

- **Severity:** P2 Minor | **Detect:** static | **Category:** color
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable, ui-ux-ai-slop-fixer). A hit is a review prompt, not evidence of a defect.
- **Why:** Gradient headline text is a second signature tell and often fails contrast.
- **Fix:** Solid text colour; emphasise with size, weight or a single typographic move.
- **Seen in:** Impeccable, ui-ux-ai-slop-fixer

### `UT-COL4` Unprompted neon glow

- **Severity:** P3 Polish | **Detect:** static | **Category:** color
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (unslop-ui, taste-skill). A hit is a review prompt, not evidence of a defect.
- **Why:** Coloured glow on dark UIs is added reflexively, not for a reason.
- **Fix:** Remove it, or give the glow a job (focus, live state) and a token.
- **Seen in:** unslop-ui, taste-skill

### `UT-COL5` Low-contrast grey text utility

- **Severity:** P2 Minor | **Detect:** static | **Category:** color
- **Basis:** Accessibility standard (`accessibility-standard`) — Grey-300/400 text is only a contrast candidate; measure it against the real background for WCAG 1.4.3.
- **Why:** Grey-300/400 text on white is below the 4.5:1 body-text threshold (WCAG 1.4.3). Verify against the real background.
- **Fix:** Move to grey-600+ on light surfaces, or measure with axe and keep only decorative uses.
- **Seen in:** WCAG 1.4.3, UI UX Pro Max

### `UT-COL6` Arbitrary hex in utility class (token bypass)

- **Severity:** P3 Polish | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable extract, shadcn skill). A hit is a review prompt, not evidence of a defect.
- **Why:** One-off hex values mean the design has no colour system, only colour accidents.
- **Fix:** Promote to a named token; replace every arbitrary value with the token.
- **Seen in:** Impeccable extract, shadcn skill

### `UT-COL7` Default shadcn theme untouched

- **Severity:** P2 Minor | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (unslop-ui, shadcn skill). A hit is a review prompt, not evidence of a defect.
- **Why:** The stock shadcn neutral primary is the most common 'default shadcn look' giveaway. Stock defaults are the tell, not shadcn.
- **Fix:** Override the theme tokens (primary, radius, font, shadow) to a deliberate system; keep component APIs.
- **Seen in:** unslop-ui, shadcn skill

### `UT-TYP1` Default sans-serif stack

- **Severity:** P2 Minor | **Detect:** static | **Category:** typography
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (frontend-design, Impeccable typeset, taste-skill). A hit is a review prompt, not evidence of a defect.
- **Why:** Inter/Geist/Roboto everywhere is the typographic average. Exempt it only if DESIGN.md names it as the brand face.
- **Fix:** Choose a face with a point of view; pair a display and a body face that are clearly distinct.
- **Seen in:** frontend-design, Impeccable typeset, taste-skill

### `UT-TYP2` Tiny text (under 12px)

- **Severity:** P2 Minor | **Detect:** static | **Category:** typography
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Web Interface Guidelines). A hit is a review prompt, not evidence of a defect.
- **Why:** Sub-12px text fails legibility for many users and often fails contrast in practice.
- **Fix:** Raise to 12px minimum for captions, 16px for body and form inputs.
- **Seen in:** Web Interface Guidelines

### `UT-TYP3` Browser zoom disabled

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.4.4, Web Interface Guidelines. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Blocking pinch zoom fails WCAG 1.4.4 and hurts low-vision users.
- **Fix:** Remove user-scalable=no / maximum-scale=1. Keep inputs at 16px+ to stop iOS auto-zoom instead.
- **Seen in:** WCAG 1.4.4, Web Interface Guidelines

### `UT-TYP4` @font-face without font-display

- **Severity:** P3 Polish | **Detect:** static | **Category:** performance
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (Core Web Vitals). A hit is a candidate; confirm it in context.
- **Why:** Without font-display text can stay invisible while the font loads, and layout shifts when it swaps.
- **Fix:** Add font-display: swap (or optional) and a size-adjusted fallback.
- **Seen in:** Core Web Vitals

### `UT-TYP5` Compressed type scale

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** typography
- **Basis:** Author judgement (`author-judgment`) — Project convention or judgement, not an externally validated threshold. Use it as a structured review question.
- **Why:** Headings and body sit a few pixels apart so nothing reads as more important.
- **Fix:** Define a real scale with clear jumps (ratio at least 1.2); one clear focal size per screen.
- **How to check:** List every distinct font-size in computed styles. Fewer than 5 steps or ratio below 1.2 between h1 and body = fail. The 1.2 threshold is a project convention, not a sourced WCAG value.
- **Seen in:** uiscanner, Impeccable typeset

### `UT-TYP6` Tracked uppercase eyebrow label

- **Severity:** P3 Polish | **Detect:** static | **Category:** typography
- **Basis:** Tool heuristic (`tool-heuristic`) — Prompt taken from a third-party design skill and rewritten here. A hit is a review prompt, not evidence of a defect.
- **Why:** A spaced-out all-caps label above each heading is common template chrome, added whatever the subject.
- **Fix:** Delete the label unless it carries information the heading does not.
- **Seen in:** Anthropic frontend-design

### `UT-LAY1` Three-up equal card grid

- **Severity:** P3 Polish | **Detect:** static | **Category:** layout
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Taste Skill, anti-ai-detection). A hit is a review prompt, not evidence of a defect.
- **Why:** Hint only: three identical feature cards is the default AI section. Confirm the cards differ in content weight and purpose.
- **Fix:** Give one item the stage; vary size and shape; replace icon-cards with real product UI or evidence.
- **Seen in:** Taste Skill, anti-ai-detection

### `UT-LAY2` Icon-in-rounded-square tile

- **Severity:** P3 Polish | **Detect:** static | **Category:** layout
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (ui-ux-ai-slop-fixer). A hit is a review prompt, not evidence of a defect.
- **Why:** A tinted rounded square holding a line icon above every heading is a template signature.
- **Fix:** Drop the tile. Use a typographic marker, a real screenshot, or nothing.
- **Seen in:** ui-ux-ai-slop-fixer

### `UT-LAY3` Glassmorphism / backdrop blur

- **Severity:** P3 Polish | **Detect:** static | **Category:** layout
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable, unslop-ui). A hit is a review prompt, not evidence of a defect.
- **Why:** Blur on surfaces that sit over nothing is decoration without function.
- **Fix:** Use solid surfaces + elevation; keep blur only for real overlap (sticky nav over content).
- **Seen in:** Impeccable, unslop-ui

### `UT-LAY4` Oversized corner radius

- **Severity:** P3 Polish | **Detect:** static | **Category:** layout
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (unslop-ui). A hit is a review prompt, not evidence of a defect.
- **Why:** One maximal radius on every element is a default; a radius scale is a decision.
- **Fix:** Define 3 radii (control, container, overlay) and apply by role.
- **Seen in:** unslop-ui

### `UT-LAY5` 100vh / h-screen layout

- **Severity:** P3 Polish | **Detect:** static | **Category:** responsive
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (UI UX Pro Max). A hit is a review prompt, not evidence of a defect.
- **Why:** 100vh ignores mobile browser chrome and clips content.
- **Fix:** Use 100dvh / h-dvh (with a vh fallback).
- **Seen in:** UI UX Pro Max

### `UT-LAY6` z-index arms race

- **Severity:** P3 Polish | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable extract). A hit is a review prompt, not evidence of a defect.
- **Why:** Thousand-level z-indexes mean there is no layering scale.
- **Fix:** Define a z-index token scale (base, sticky, overlay, modal, toast).
- **Seen in:** Impeccable extract

### `UT-LAY7` Fixed pixel width on layout

- **Severity:** P3 Polish | **Detect:** static | **Category:** responsive
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.4.10. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Hard-coded 900px+ widths overflow narrow viewports (WCAG 1.4.10 reflow).
- **Fix:** Use max-width with fluid width; verify at 320px.
- **Seen in:** WCAG 1.4.10

### `UT-LAY8` Overflow-x hidden band-aid

- **Severity:** P3 Polish | **Detect:** static | **Category:** responsive
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable adapt). A hit is a review prompt, not evidence of a defect.
- **Why:** Often added to hide a horizontal-overflow bug instead of fixing the element that overflows.
- **Fix:** Find the overflowing element (outline * in DevTools) and fix it.
- **Seen in:** Impeccable adapt

### `UT-A11-1` Focus outline removed with no replacement

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.4.7, Web Interface Guidelines. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Invisible keyboard focus fails WCAG 2.4.7 and makes the UI unusable without a mouse.
- **Fix:** Style :focus-visible with a high-contrast, unobscured ring; never remove outline without a replacement.
- **Seen in:** WCAG 2.4.7, Web Interface Guidelines

### `UT-A11-2` Image without alt

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.1.1. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Missing alt fails WCAG 1.1.1. Decorative images need alt="".
- **Fix:** Describe informative images; use alt="" for decoration.
- **Seen in:** WCAG 1.1.1

### `UT-A11-3` Click handler on non-interactive element

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.1.1, Web Interface Guidelines. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** div/span with onClick is not focusable and has no role: keyboard and screen-reader users cannot operate it.
- **Fix:** Use <button> or <a>. Semantics before ARIA.
- **Seen in:** WCAG 2.1.1, Web Interface Guidelines

### `UT-A11-4` Icon-only button without accessible name

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 4.1.2, Web Interface Guidelines. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** A button whose only child is an icon has no name (WCAG 4.1.2).
- **Fix:** Add aria-label (describe the action, not the icon) or visually-hidden text.
- **Seen in:** WCAG 4.1.2, Web Interface Guidelines

### `UT-A11-5` Positive tabindex

- **Severity:** P2 Minor | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.4.3. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** tabindex > 0 hijacks natural focus order (WCAG 2.4.3).
- **Fix:** Fix DOM order; use tabindex 0 / -1 only.
- **Seen in:** WCAG 2.4.3

### `UT-A11-6` Paste blocked on an input

- **Severity:** P2 Minor | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — WCAG 3.3.8 applies to authentication inputs (login and password). On other inputs a blocked paste is a usability prompt, not an AA failure.
- **Why:** Blocking paste breaks password managers. On login or password fields, it can fail WCAG 3.3.8 (Accessible Authentication).
- **Fix:** Remove the handler.
- **Seen in:** WCAG 3.3.8, Web Interface Guidelines

### `UT-A11-7` <html> without lang

- **Severity:** P1 Major | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 3.1.1. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Screen readers need the page language to pronounce text (WCAG 3.1.1).
- **Fix:** Set <html lang="en"> (or the real language).
- **Seen in:** WCAG 3.1.1

### `UT-A11-8` Missing viewport meta

- **Severity:** P1 Major | **Detect:** static | **Category:** responsive
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (UI UX Pro Max). A hit is a review prompt, not evidence of a defect.
- **Why:** Without a viewport meta tag mobile browsers render a desktop-width page.
- **Fix:** <meta name="viewport" content="width=device-width, initial-scale=1">
- **Seen in:** UI UX Pro Max

### `UT-A11-9` Placeholder used as the only label

- **Severity:** P2 Minor | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 3.3.2. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Placeholders vanish on input and are not reliable labels (WCAG 3.3.2).
- **Fix:** Add a visible <label> bound by id/htmlFor.
- **Seen in:** WCAG 3.3.2

### `UT-A11-10` Hover-only reveal

- **Severity:** P2 Minor | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.1.1, Web Interface Guidelines. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Controls revealed only on hover are unreachable by keyboard (WCAG 2.1.1) and touch.
- **Fix:** Mirror every hover reveal with focus-within / focus-visible, and keep it visible on touch.
- **Seen in:** WCAG 2.1.1, Web Interface Guidelines

### `UT-A11-11` Motion with no reduced-motion handling anywhere

- **Severity:** P2 Minor | **Detect:** static | **Category:** motion
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.3.3, which is Level AAA and not required for AA. Treat a hit as a prompt, not an AA failure.
- **Why:** Animation with no prefers-reduced-motion path can trigger vestibular symptoms. WCAG 2.3.3 (Animation from Interactions, Level AAA) expects a way to disable interaction-triggered motion.
- **Fix:** Add a global @media (prefers-reduced-motion: reduce) block and/or useReducedMotion in the motion layer.
- **Seen in:** WCAG 2.3.3, taste-skill, Emil Kowalski

### `UT-A11-12` Dead link (href="#")

- **Severity:** P2 Minor | **Detect:** static | **Category:** states
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (ui-ux-ai-slop-fixer). A hit is a review prompt, not evidence of a defect.
- **Why:** Placeholder links ship as dead ends and scroll the page to top.
- **Fix:** Wire the real destination or render a <button>.
- **Seen in:** ui-ux-ai-slop-fixer

### `UT-A11-13` Native alert/confirm dialogs

- **Severity:** P3 Polish | **Detect:** static | **Category:** states
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Web Interface Guidelines). A hit is a review prompt, not evidence of a defect.
- **Why:** Native dialogs are unstyled, unbranded and block the thread; destructive actions deserve Undo or an in-product confirm.
- **Fix:** Use an accessible dialog / toast with Undo.
- **Seen in:** Web Interface Guidelines

### `UT-A11-14` Autoplay video without controls

- **Severity:** P2 Minor | **Detect:** static | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.2.2. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Moving content longer than 5s needs a pause mechanism (WCAG 2.2.2).
- **Fix:** Add controls or a visible pause button; respect reduced-motion by not autoplaying.
- **Seen in:** WCAG 2.2.2

### `UT-MOT1` transition: all

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Emil Kowalski). A hit is a review prompt, not evidence of a defect.
- **Why:** Animates properties you did not mean to, causes layout jank.
- **Fix:** Name exact properties (transform, opacity, background-color).
- **Seen in:** Emil Kowalski

### `UT-MOT2` ease-in on UI motion

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Emil Kowalski). A hit is a review prompt, not evidence of a defect.
- **Why:** A plain ease-in can delay feedback on an entrance or action; it may be appropriate for some exits. This regex hit is only a review prompt, not proof of bad motion.
- **Fix:** Choose easing to fit motion direction, purpose, and user expectations. Do not replace a curve by name alone; check timing and rendered behavior.
- **Seen in:** Emil Kowalski

### `UT-MOT3` Looping decorative animation

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable, taste-skill). A hit is a review prompt, not evidence of a defect.
- **Why:** Infinite pulses on badges and CTAs add noise and fail 2.2.2 when they run > 5s.
- **Fix:** Animate once, on a state change. Keep loops for true loading/live indicators.
- **Seen in:** Impeccable, taste-skill

### `UT-MOT4` Entrance from scale(0)

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Emil Kowalski). A hit is a review prompt, not evidence of a defect.
- **Why:** Nothing in the real world appears from nothing; scale(0) entrances feel cheap.
- **Fix:** Start at scale 0.95 with opacity 0; scale popovers from their trigger.
- **Seen in:** Emil Kowalski

### `UT-MOT5` Scroll listener driving UI

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (taste-skill). A hit is a review prompt, not evidence of a defect.
- **Why:** Main-thread scroll listeners cause jank and break reduced-motion expectations.
- **Fix:** Use IntersectionObserver, CSS scroll-driven animation, or a motion library.
- **Seen in:** taste-skill

### `UT-MOT6` Slow UI transition

- **Severity:** P3 Polish | **Detect:** static | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Emil Kowalski). A hit is a review prompt, not evidence of a defect.
- **Why:** UI feedback beyond ~300ms feels laggy (modals and drawers are the exception).
- **Fix:** Cut to 150-250ms for controls and popovers.
- **Seen in:** Emil Kowalski

### `UT-MOT7` No press feedback on controls

- **Severity:** P3 Polish | **Detect:** rendered | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Emil Kowalski). A hit is a review prompt, not evidence of a defect.
- **Why:** Buttons that do not respond to :active feel dead.
- **Fix:** Add transform: scale(0.97) on :active, 100-160ms.
- **How to check:** Playwright: mouse.down() on each button, screenshot/computed transform differs from rest state.
- **Seen in:** Emil Kowalski

### `UT-MOT8` Animation on keyboard or very frequent actions

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Prompt taken from a third-party design skill and rewritten here. A hit is a review prompt, not evidence of a defect.
- **Why:** Motion on a repeated action adds delay each time and makes the interface feel slow.
- **Fix:** Respond instantly to keyboard-initiated and very frequent actions.
- **How to check:** Use the keyboard path for the main task several times in a row.
- **Seen in:** Emil Kowalski skills

### `UT-MOT9` Same entrance animation on every section

- **Severity:** P3 Polish | **Detect:** judgment | **Category:** motion
- **Basis:** Tool heuristic (`tool-heuristic`) — Prompt taken from a third-party design skill and rewritten here. A hit is a review prompt, not evidence of a defect.
- **Why:** A uniform fade-up on everything draws attention to nothing and reads as a default.
- **Fix:** Keep at most one deliberate sequence; let the rest appear.
- **How to check:** Scroll the page once and list what animates without a user action.
- **Seen in:** Anthropic frontend-design

### `UT-CPY1` Buzzword filler copy

- **Severity:** P3 Polish | **Detect:** static | **Category:** copy
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable clarify, ui-ux-ai-slop-fixer). A hit is a review prompt, not evidence of a defect.
- **Why:** Interchangeable phrases are the copy version of the purple gradient.
- **Fix:** Say what the product does, to whom, with a concrete noun and number.
- **Seen in:** Impeccable clarify, ui-ux-ai-slop-fixer

### `UT-CPY2` Placeholder content shipped

- **Severity:** P2 Minor | **Detect:** static | **Category:** copy
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (frontend-design). A hit is a review prompt, not evidence of a defect.
- **Why:** Placeholder text produces placeholder-looking design and erodes trust.
- **Fix:** Replace with real content before judging the layout.
- **Seen in:** frontend-design

### `UT-CPY3` Emoji used as icons

- **Severity:** P3 Polish | **Detect:** static | **Category:** sameness
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (UI UX Pro Max, unslop-ui). A hit is a review prompt, not evidence of a defect.
- **Why:** Emoji bullets and feature icons signal low effort and render differently per OS.
- **Fix:** Use one real icon set at one stroke weight, or no icon.
- **Seen in:** UI UX Pro Max, unslop-ui

### `UT-CPY4` Generic button labels

- **Severity:** P3 Polish | **Detect:** static | **Category:** copy
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Web Interface Guidelines). A hit is a review prompt, not evidence of a defect.
- **Why:** 'Get Started' + 'Learn More' is the template CTA pair. Labels should name the outcome.
- **Fix:** Label the specific action: 'Create workspace', 'Save API key'.
- **Seen in:** Web Interface Guidelines

### `UT-CPY5` Unverifiable social proof

- **Severity:** P2 Minor | **Detect:** static | **Category:** copy
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Taste Skill). A hit is a review prompt, not evidence of a defect.
- **Why:** Invented stats and logos are a trust risk and a sameness tell. Verify each is real and sourced.
- **Fix:** Replace with a real customer, a real number with a date, or remove.
- **Seen in:** Taste Skill

### `UT-CPY6` Generic error copy

- **Severity:** P3 Polish | **Detect:** static | **Category:** states
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Web Interface Guidelines, Impeccable clarify). A hit is a review prompt, not evidence of a defect.
- **Why:** Errors should say what happened and what to do next.
- **Fix:** Write cause + fix: 'Your API key is expired. Generate a new key in Settings.'
- **Seen in:** Web Interface Guidelines, Impeccable clarify

### `UT-CPY7` Arrow appended to link or button text

- **Severity:** P3 Polish | **Detect:** static | **Category:** copy
- **Basis:** Tool heuristic (`tool-heuristic`) — Prompt taken from a third-party design skill and rewritten here. A hit is a review prompt, not evidence of a defect.
- **Why:** A trailing arrow on every call to action is a template habit and may be read aloud by screen readers.
- **Fix:** Remove it, or keep it only where direction is real and mark the glyph aria-hidden.
- **Seen in:** Anthropic frontend-design

### `UT-PRF1` Image without dimensions

- **Severity:** P2 Minor | **Detect:** static | **Category:** performance
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (Core Web Vitals, UI UX Pro Max). A hit is a candidate; confirm it in context.
- **Why:** Images without reserved space cause layout shift (CLS > 0.1).
- **Fix:** Set width/height or aspect-ratio; add loading=lazy below the fold.
- **Seen in:** Core Web Vitals, UI UX Pro Max

### `UT-PRF2` Render-blocking font @import

- **Severity:** P3 Polish | **Detect:** static | **Category:** performance
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (Core Web Vitals). A hit is a candidate; confirm it in context.
- **Why:** CSS @import serialises requests and delays first paint.
- **Fix:** Use <link rel=preconnect> + <link rel=stylesheet>, or self-host with font-display.
- **Seen in:** Core Web Vitals

### `UT-SYS1` Inline style with hard-coded colour

- **Severity:** P3 Polish | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable extract). A hit is a review prompt, not evidence of a defect.
- **Why:** Inline hex bypasses theming and dark mode.
- **Fix:** Use a token (CSS variable / theme class).
- **Seen in:** Impeccable extract

### `UT-SYS2` Raw palette utilities instead of semantic tokens

- **Severity:** P3 Polish | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (shadcn skill). A hit is a review prompt, not evidence of a defect.
- **Why:** In a shadcn/token project, raw palette classes mean components ignore the theme. Informational elsewhere.
- **Fix:** Use bg-background, text-foreground, border-border, text-muted-foreground.
- **Seen in:** shadcn skill

### `UT-SYS3` !important

- **Severity:** P3 Polish | **Detect:** static | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable). A hit is a review prompt, not evidence of a defect.
- **Why:** Specificity wars are a symptom of missing component boundaries.
- **Fix:** Fix the cascade (layers / component scope).
- **Seen in:** Impeccable

### `UT-SYS4` Duplicate component implementations

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** system
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (shadcn skill, Impeccable extract). A hit is a review prompt, not evidence of a defect.
- **Why:** Five different buttons for the same action means the design system is not being used.
- **Fix:** Collapse to one component with variants; delete the rest.
- **How to check:** grep -rE '<button|<Button' | cluster by class strings; screenshot every primary button and overlay them.
- **Seen in:** shadcn skill, Impeccable extract

### `UT-SAM1` Swap test fails

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** If you swap the logo and name for a competitor's and nothing feels wrong, the UI has no identity.
- **Fix:** Anchor to a concrete product truth: its objects, vocabulary, data, materials and users.
- **How to check:** Cover the logo, screenshot the hero, ask a fresh agent/person 'what is this product and who is it for?' and 'which competitor could this be?'
- **Seen in:** frontend-design, Taste Skill

### `UT-SAM2` AI median skeleton

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Hero, logo row, three cards, testimonials, pricing, FAQ, footer: the statistical mean of SaaS pages.
- **Fix:** Delete sections that do not earn their screen; reorder around the one job of the page.
- **How to check:** Write the section list. If it matches the skeleton in 6+ items, fail.
- **Seen in:** anti-ai-detection, Taste Skill

### `UT-SAM3` Second-order default look

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** The tasteful escape that became the new median: cream + terracotta + serif, near-black + one acid accent, all-caps mono labels, 01/02/03 numbering, one coloured word in the headline.
- **Fix:** State the direction in words first, then check it is not on this list. Era drift is real.
- **How to check:** Check palette, display face, label style, numbering and headline emphasis against the list.
- **Seen in:** frontend-design, avoid-ai-design, ui-ux-ai-slop-fixer

### `UT-SAM4` Centered hero + pill badge + dual CTA

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** 'New: AI-powered...' pill, centred headline, two buttons, dark mesh behind.
- **Fix:** Open with the most characteristic thing in the subject's world: a live demo, real data, an object, a sentence only this product can say.
- **How to check:** Screenshot the first viewport at 1440x900.
- **Seen in:** frontend-design, Taste Skill

### `UT-SAM5` No focal point / equal-weight sections

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Every section has the same rhythm, padding and card treatment; nothing deserves the whole screen.
- **Fix:** Decide what earns a full screen and cut the rest; vary density on purpose.
- **How to check:** Blur screenshots to 8px: can you still tell where to look first?
- **Seen in:** Taste Skill, Impeccable distill

### `UT-SAM6` Generic imagery

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Abstract blobs, stock handshake photos and fake dashboard mockups carry no information.
- **Fix:** Use real product UI, real photographs, real data, or commissioned illustration.
- **How to check:** Ask of each image: what does it tell the user that text cannot?
- **Seen in:** Taste Skill

### `UT-SAM7` Template dashboard

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Left sidebar, four KPI cards, one line chart, one table: no domain thinking.
- **Fix:** Start from the user's decision: what do they need to decide in 10 seconds? Design around that.
- **How to check:** List the top 3 user decisions and check each is answerable in one glance.
- **Seen in:** Impeccable critique

### `UT-SAM8` No owned identity assets

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** No wordmark, illustration style, photography direction, iconography or signature interaction.
- **Fix:** Own at least three: wordmark, a type voice, one signature moment, an image style.
- **How to check:** Inventory the assets; count the ones that are not defaults.
- **Seen in:** UI UX Pro Max brand skills, Taste Skill

### `UT-SAM9` Lookalike test fails

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Put your page next to the default AI output for the same brief and 5 competitors; if a stranger cannot pick yours out, the sea of sameness has you.
- **Fix:** Re-run the direction step with an explicit anti-reference list.
- **How to check:** Generate the baseline with the generic prompt, screenshot all, shuffle, ask three people to find yours.
- **Seen in:** uiscanner, frontend-design

### `UT-SAM10` Interchangeable brand voice

- **Severity:** P2 Minor | **Detect:** judgment | **Category:** sameness
- **Basis:** Author judgement (`author-judgment`) — Project judgement tied to the proposed distinctiveness measure in docs/validation/DISTINCTIVENESS.md. Not a measurement.
- **Why:** Headlines like 'Build faster. Ship smarter.' could belong to any product.
- **Fix:** Write copy only this product could say; name real nouns.
- **How to check:** Paste the headlines into a different product's page: does it still fit?
- **Seen in:** Impeccable clarify

### `UT-REN1` Contrast failures (rendered)

- **Severity:** P1 Major | **Detect:** rendered | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.4.3, axe-core. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Text under 4.5:1 (3:1 large text and UI components) fails WCAG 1.4.3 / 1.4.11.
- **Fix:** Adjust tokens, not individual elements.
- **How to check:** axe-core color-contrast rule via @axe-core/playwright on every route and theme.
- **Seen in:** WCAG 1.4.3, axe-core

### `UT-REN2` Target size too small

- **Severity:** P1 Major | **Detect:** rendered | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — WCAG 2.5.8 has exceptions (inline links in sentences, user-agent sizing, essential presentation). Confirm each candidate in context.
- **Why:** WCAG 2.5.8 (Target Size Minimum, Level AA) needs 24x24 CSS px for pointer targets, with exceptions such as inline links in sentences, user-agent default sizing, and essential presentation.
- **Fix:** Pad hit areas; keep 8px spacing between targets.
- **How to check:** Playwright: boundingBox() on every button/link/input; flag width or height < 24 as a review candidate only. Check the WCAG 2.5.8 exceptions (inline links in sentences, user-agent default sizing, essential presentation) before treating a small target as a failure.
- **Seen in:** WCAG 2.5.8, UI UX Pro Max

### `UT-REN3` Keyboard trap or unreachable primary action

- **Severity:** P0 Blocking | **Detect:** rendered | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.1.2, WAI-ARIA APG. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** If the main task cannot be completed by keyboard, the UI is blocked for a whole class of users.
- **Fix:** Fix DOM order, focus management and modal trapping/return per WAI-ARIA patterns.
- **How to check:** Tab through each flow with the mouse unplugged; Shift+Tab out of every modal; Esc closes overlays.
- **Seen in:** WCAG 2.1.2, WAI-ARIA APG

### `UT-REN4` Focus obscured by sticky UI

- **Severity:** P1 Major | **Detect:** rendered | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 2.4.11. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Sticky headers/banners covering the focused element fail WCAG 2.4.11.
- **Fix:** scroll-padding-top equal to header height; keep banners dismissible.
- **How to check:** Tab through long pages and watch the focused element at the viewport edges.
- **Seen in:** WCAG 2.4.11

### `UT-REN5` Horizontal scroll at 320px / 400% zoom

- **Severity:** P1 Major | **Detect:** rendered | **Category:** responsive
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.4.10. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Content must reflow without two-dimensional scrolling (WCAG 1.4.10).
- **Fix:** Fluid layouts; wrap long strings; tables get a responsive pattern.
- **How to check:** Playwright at 320x640: document.documentElement.scrollWidth > clientWidth.
- **Seen in:** WCAG 1.4.10

### `UT-REN6` Core Web Vitals over budget

- **Severity:** P1 Major | **Detect:** rendered | **Category:** performance
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (web.dev/vitals, Lighthouse). A hit is a candidate; confirm it in context.
- **Why:** Good = LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at the 75th percentile. INP is a field metric; Lighthouse lab runs cannot measure it.
- **Fix:** Optimise the LCP element, defer non-critical JS, reserve space.
- **How to check:** Lighthouse CI on mobile gives lab LCP, CLS and a TBT proxy only. Use field data (CrUX or RUM) for INP and p75 checks; do not call Core Web Vitals passed from lab data alone.
- **Seen in:** web.dev/vitals, Lighthouse

### `UT-REN7` Heading structure broken

- **Severity:** P2 Minor | **Detect:** rendered | **Category:** a11y
- **Basis:** Accessibility standard (`accessibility-standard`) — Heading-order alone is an axe best-practice check, not a WCAG failure. Confirm missing or misleading headings against WCAG 1.3.1 and 2.4.6 by hand.
- **Why:** Skipped heading levels alone are an axe best-practice finding, not a WCAG failure. Missing or misleading headings also weaken WCAG 1.3.1 and 2.4.6, and confusing heading order hinders screen reader navigation.
- **Fix:** One h1; levels descend without gaps; style with classes not tags.
- **How to check:** axe heading-order rule (best practice, not a WCAG failure by itself) or a Playwright DOM walk; confirm missing or misleading headings by hand.
- **Seen in:** WCAG 1.3.1, WCAG 2.4.6, axe-core heading-order (best practice)

### `UT-REN8` Text resize/spacing breaks layout

- **Severity:** P2 Minor | **Detect:** rendered | **Category:** responsive
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 1.4.4, WCAG 1.4.12. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Users override text spacing and zoom text to 200%; fixed-height containers clip.
- **Fix:** Use min-height, not height; allow wrapping; test long strings.
- **How to check:** Inject the WCAG 1.4.12 text-spacing bookmarklet CSS and zoom text 200%.
- **Seen in:** WCAG 1.4.4, WCAG 1.4.12

### `UT-REN9` Edge or focus ring drawn only with box-shadow

- **Severity:** P2 Minor | **Detect:** rendered | **Category:** a11y
- **Basis:** Published guidance (`published-guidance`) — Forced-colors mode removes box-shadow. Whether the loss fails a WCAG criterion depends on what the shadow conveyed.
- **Why:** In forced-colors mode the indicator disappears, so controls can lose their edge or visible focus.
- **Fix:** Keep a transparent border or outline beneath the shadow so the system colour can draw it.
- **How to check:** Emulate forced-colors: active, tab through controls, and compare screenshots.
- **Seen in:** Jakub Krehel better-ui, CSS Color Adjust

### `UT-ST1` Missing empty / loading / error states

- **Severity:** P1 Major | **Detect:** judgment | **Category:** states
- **Basis:** Tool heuristic (`tool-heuristic`) — Heuristic from other tools (Impeccable harden, Impeccable onboard). A hit is a review prompt, not evidence of a defect.
- **Why:** AI-generated UI shows the happy path with seed data; real users meet blank, slow and broken.
- **Fix:** Design all seven states per view: empty, loading, partial, error, success, offline, permission-denied.
- **How to check:** Throttle the network, return 500s, clear the data, revoke permissions; screenshot each.
- **Seen in:** Impeccable harden, Impeccable onboard

### `UT-ST2` Primary task dead-ends

- **Severity:** P0 Blocking | **Detect:** judgment | **Category:** states
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (Nielsen heuristic 1, 3, 9). A hit is a candidate; confirm it in context.
- **Why:** A flow that cannot finish (broken form, button wired to nothing, modal with no exit) blocks the product's reason to exist.
- **Fix:** Fix before any visual work.
- **How to check:** Walk each primary job-to-be-done end to end, on desktop and mobile, as a first-time user.
- **Seen in:** Nielsen heuristic 1, 3, 9

### `UT-ST3` Destructive action without confirm or undo

- **Severity:** P1 Major | **Detect:** judgment | **Category:** states
- **Basis:** Published guidance (`published-guidance`) — Based on published guidance (Nielsen heuristic 5, Web Interface Guidelines). A hit is a candidate; confirm it in context.
- **Why:** Delete / overwrite with one click and no Undo violates error prevention.
- **Fix:** Prefer Undo with a safe window; otherwise a specific confirm naming the object.
- **How to check:** Find every delete/reset/leave-page; trigger it.
- **Seen in:** Nielsen heuristic 5, Web Interface Guidelines

### `UT-ST4` Forms lose or hide errors

- **Severity:** P1 Major | **Detect:** judgment | **Category:** states
- **Basis:** Accessibility standard (`accessibility-standard`) — Cites WCAG 3.3.1, UI UX Pro Max. A hit is a candidate; confirm the failure in the rendered UI before scoring.
- **Why:** Clearing input on error, errors only in colour, or errors far from the field.
- **Fix:** Keep input, inline messages tied via aria-describedby, summary + focus first error.
- **How to check:** Submit each form empty, invalid and with the network down.
- **Seen in:** WCAG 3.3.1, UI UX Pro Max

## Severity is a default, not a verdict

P0 means a primary job is blocked; P1 a major core-flow, accessibility or viewport issue; P2 a meaningful clarity, trust or identity concern; P3 polish. Reassess impact and confidence for the actual product. A heuristic hit is not confirmed until the code and the rendered behavior are checked.

The catalogue IDs are stable references for reports, not objective scores. See [`METHOD.md`](METHOD.md), [`ROADMAP.md`](ROADMAP.md), and the JSON for the full rationale and fix fields.
