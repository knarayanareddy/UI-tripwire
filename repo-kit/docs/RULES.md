# Rule catalogue

The versioned source of truth is [`../rules/ui-tripwire-rules.json`](../rules/ui-tripwire-rules.json). It contains 75 rules: 50 static candidates, 9 rendered checks, and 16 judgment checks. Each entry includes a stable ID, severity, detection mode, category, rationale, suggested fix, and optional implementation notes/references. Schema v2 adds a per-rule `basis` (`wcag`, `industry-guidance` or `tool-heuristic`), `applies_when`, `min_reviewers` (2) and a shared outcome vocabulary: `pass`, `fail`, `inconclusive`, `not_tested`.

Rule IDs are stable historical identifiers. The `UT-A11` prefix does not mean every such rule checks an accessibility criterion: `UT-A11-8` is responsive, and `UT-A11-11`, `UT-A11-12` and `UT-A11-13` are motion or state prompts. The `category` field is authoritative.

## Detection modes

- **Static:** Python CLI compiles the rule pattern and scans supported source/style files. A match is a candidate only; inspect code and rendered behavior. Regex cannot understand a framework's full semantics, computed styles, or dynamic content.
- **Rendered:** browser-dependent checks. The rule catalogue describes the check; it does not mean the Python CLI runs it. Use the roadmap's browser tests, axe, measurements, and manual validation.
- **Judgment:** needs reasoned review (often screenshots, product context, and/or task observation). Do not auto-fail a build on an opinion.

The interactive handbook's paste-in scanner is a convenience for source snippets and runs static regex rules in the browser. It does not implement the CLI's repository walking, ignores, baseline, SARIF output, or all project-scoped semantics. For repo-wide scans, use the Python CLI.

## Full catalogue

| ID | Default severity | Mode | Category | Rule |
| --- | --- | --- | --- | --- |
| `UT-COL1` | P2 | static | color | AI-purple default primary |
| `UT-COL2` | P2 | static | color | Purple-to-blue gradient |
| `UT-COL3` | P2 | static | color | Gradient-clipped heading text |
| `UT-COL4` | P3 | static | color | Unprompted neon glow |
| `UT-COL5` | P2 | static | color | Low-contrast grey text utility |
| `UT-COL6` | P3 | static | system | Arbitrary hex in utility class (token bypass) |
| `UT-COL7` | P2 | static | system | Default shadcn theme untouched |
| `UT-TYP1` | P2 | static | typography | Default sans-serif stack |
| `UT-TYP2` | P2 | static | typography | Tiny text (under 12px) |
| `UT-TYP3` | P1 | static | a11y | Browser zoom disabled |
| `UT-TYP4` | P3 | static | performance | @font-face without font-display |
| `UT-TYP5` | P2 | judgment | typography | Compressed type scale |
| `UT-LAY1` | P3 | static | layout | Three-up equal card grid |
| `UT-LAY2` | P3 | static | layout | Icon-in-rounded-square tile |
| `UT-LAY3` | P3 | static | layout | Glassmorphism / backdrop blur |
| `UT-LAY4` | P3 | static | layout | Oversized corner radius |
| `UT-LAY5` | P3 | static | responsive | 100vh / h-screen layout |
| `UT-LAY6` | P3 | static | system | z-index arms race |
| `UT-LAY7` | P3 | static | responsive | Fixed pixel width on layout |
| `UT-LAY8` | P3 | static | responsive | Overflow-x hidden band-aid |
| `UT-A11-1` | P1 | static | a11y | Focus outline removed with no replacement |
| `UT-A11-2` | P1 | static | a11y | Image without alt |
| `UT-A11-3` | P1 | static | a11y | Click handler on non-interactive element |
| `UT-A11-4` | P1 | static | a11y | Icon-only button without accessible name |
| `UT-A11-5` | P2 | static | a11y | Positive tabindex |
| `UT-A11-6` | P2 | static | a11y | Paste blocked on an input |
| `UT-A11-7` | P1 | static | a11y | `<html>` without lang |
| `UT-A11-8` | P1 | static | responsive | Missing viewport meta |
| `UT-A11-9` | P2 | static | a11y | Placeholder used as the only label |
| `UT-A11-10` | P2 | static | a11y | Hover-only reveal |
| `UT-A11-11` | P2 | static | motion | Motion with no reduced-motion handling anywhere |
| `UT-A11-12` | P2 | static | states | Dead link (`href="#"`) |
| `UT-A11-13` | P3 | static | states | Native alert/confirm dialogs |
| `UT-A11-14` | P2 | static | a11y | Autoplay video without controls |
| `UT-MOT1` | P3 | static | motion | `transition: all` |
| `UT-MOT2` | P3 | static | motion | `ease-in` on UI motion |
| `UT-MOT3` | P3 | static | motion | Looping decorative animation |
| `UT-MOT4` | P3 | static | motion | Entrance from `scale(0)` |
| `UT-MOT5` | P3 | static | motion | Scroll listener driving UI |
| `UT-MOT6` | P3 | static | motion | Slow UI transition |
| `UT-MOT7` | P3 | rendered | motion | No press feedback on controls |
| `UT-CPY1` | P3 | static | copy | Buzzword filler copy |
| `UT-CPY2` | P2 | static | copy | Placeholder content shipped |
| `UT-CPY3` | P3 | static | sameness | Emoji used as icons |
| `UT-CPY4` | P3 | static | copy | Generic button labels |
| `UT-CPY5` | P2 | static | copy | Unverifiable social proof |
| `UT-CPY6` | P3 | static | states | Generic error copy |
| `UT-PRF1` | P2 | static | performance | Image without dimensions |
| `UT-PRF2` | P3 | static | performance | Render-blocking font `@import` |
| `UT-SYS1` | P3 | static | system | Inline style with hard-coded colour |
| `UT-SYS2` | P3 | static | system | Raw palette utilities instead of semantic tokens |
| `UT-SYS3` | P3 | static | system | `!important` |
| `UT-SYS4` | P2 | judgment | system | Duplicate component implementations |
| `UT-SAM1` | P2 | judgment | sameness | Swap test fails |
| `UT-SAM2` | P2 | judgment | sameness | AI median skeleton |
| `UT-SAM3` | P2 | judgment | sameness | Second-order default look |
| `UT-SAM4` | P2 | judgment | sameness | Centered hero + pill badge + dual CTA |
| `UT-SAM5` | P2 | judgment | sameness | No focal point / equal-weight sections |
| `UT-SAM6` | P2 | judgment | sameness | Generic imagery |
| `UT-SAM7` | P2 | judgment | sameness | Template dashboard |
| `UT-SAM8` | P2 | judgment | sameness | No owned identity assets |
| `UT-SAM9` | P2 | judgment | sameness | Lookalike test fails |
| `UT-SAM10` | P2 | judgment | sameness | Interchangeable brand voice |
| `UT-REN1` | P1 | rendered | a11y | Contrast failures (rendered) |
| `UT-REN2` | P1 | rendered | a11y | Target size too small |
| `UT-REN3` | P0 | rendered | a11y | Keyboard trap or unreachable primary action |
| `UT-REN4` | P1 | rendered | a11y | Focus obscured by sticky UI |
| `UT-REN5` | P1 | rendered | responsive | Horizontal scroll at 320px / 400% zoom |
| `UT-REN6` | P1 | rendered | performance | Core Web Vitals over budget |
| `UT-REN7` | P2 | rendered | a11y | Heading structure broken |
| `UT-REN8` | P2 | rendered | responsive | Text resize/spacing breaks layout |
| `UT-ST1` | P1 | judgment | states | Missing empty / loading / error states |
| `UT-ST2` | P0 | judgment | states | Primary task dead-ends |
| `UT-ST3` | P1 | judgment | states | Destructive action without confirm or undo |
| `UT-ST4` | P1 | judgment | states | Forms lose or hide errors |

## Severity is a default, not a verdict

P0 means a primary job is blocked; P1 a major core-flow/accessibility/viewport issue; P2 a meaningful clarity, trust, or identity concern; P3 polish. Reassess impact and confidence for the actual product. A generic-looking color is not automatically a finding; an apparent lack of accessible naming is not confirmed until semantics are checked.

The catalogue IDs are stable references for reports, not objective scores. See [`METHOD.md`](METHOD.md), [`ROADMAP.md`](ROADMAP.md), and the full rationale/fix fields in the JSON for intended use.
