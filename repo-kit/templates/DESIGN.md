# DESIGN.md: the design contract

> The antidote to averaging. A model that has this in context has no blanks left to fill with defaults.
> Keep it short, specific and testable. Update it when you make a decision, not after.
> (`/impeccable document` can draft it from existing code; Emil Kowalski's `learn-taste` skill appends rules from your corrections.)

## 1. Direction (words first)
- **Purpose:** what problem the interface solves, for whom
- **Tone (pick a committed one, not "clean and modern"):**
- **Differentiation:** the one thing someone will remember
- **Signature moment:** where it happens (e.g. the first screen, the empty state, the confirmation)

## 2. Tokens
Colour (named, with roles; prefer OKLCH):
| Token | Value | Role |
| --- | --- | --- |
| `--paper` | | page background |
| `--ink` | | body text (>= 7:1 on paper) |
| `--signal` | | the one accent, used for the primary action and nothing else |
| `--muted` | | secondary text (>= 4.5:1) |
| `--danger` / `--ok` | | state only |

Type (two families at most, clearly distinct):
| Role | Family | Sizes (scale ratio) | Notes |
| --- | --- | --- | --- |
| Display | | | |
| Body | | | line length < 75ch; serif gets more line-height |
| Mono / data | | | tabular-nums for numbers |

Space: 4px base; scale `4 8 12 16 24 32 48 72 112`. Radius scale: control / container / overlay. Elevation: 0, 1, 2 only. z-index scale: base, sticky, overlay, modal, toast.

## 3. Layout rules
Grid, max widths, alignment (left / centre / justified and why), what deserves a full screen, what we never do (e.g. nested cards).

## 4. Motion rules
Ask in order: how often seen? purpose? easing? duration?
- Do not delay essential keyboard feedback with animation; avoid gratuitous motion on frequent actions.
- Choose easing by direction and purpose; ease-in can suit an exit. Brief UI transitions are often under 300ms, but confirm duration in context (large overlays may take longer).
- Buttons have clear pressed feedback; popovers originate from their trigger. Honour `prefers-reduced-motion`.

## 5. Components
One component per job. Source of truth: (shadcn registry / Storybook / Figma file). List existing variants and their rationale; investigate unlisted variants rather than treating them as defects by default.

## 6. Voice
Three adjectives with an example sentence each. Banned phrases: supercharge, unleash, seamless, next-level, all-in-one.

## 7. Banned defaults (checked by ui-tripwire)
List the rule ids this project explicitly allows or bans, with a reason for each exception, e.g. `UT-TYP1 allowed: Inter is the brand face (see brand guide v3)`. Treat rule hits as review candidates, not automatic failures.

## 8. Accessibility floor
Evaluate applicable WCAG 2.2 AA criteria. Text contrast: typically 4.5:1 (3:1 for qualifying large text); non-text UI contrast 3:1 where required. Meet target-size criterion 2.5.8 in context (24×24 CSS px minimum or applicable exceptions); aim for 44px touch targets where practical. Visible/unobscured focus, reduced motion, and keyboard parity for hover.

## 9. Lessons log
Date, correction made, rule extracted, why.
