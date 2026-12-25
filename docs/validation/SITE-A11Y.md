# Own-site browser and accessibility check

**Date:** 2026-12-19, updated 2026-12-25. **Scope:** the interactive handbook in `src/`. **Result:** 69 Playwright tests pass and 18 skip across Chromium, Firefox and WebKit (87 collected on macOS after the fixes below). Chromium runs 29 tests; Firefox and WebKit run the 20 smoke, accessibility and resilience tests and skip the 9 Chromium-only focus-template tests. axe reports zero automated WCAG A/AA violations at 1440×900, 390×844 and 320×640. This is a self-check, not an independent audit or a WCAG conformance claim.

## How to run

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` builds the app and serves `dist/` with `vite preview` on `127.0.0.1:4173`. It runs all three Playwright projects: Chromium, Firefox and WebKit. The required CI `e2e` job runs Chromium on Node 22 and 24 with `npm run test:e2e:chromium`. The required CI `e2e-cross-browser` job runs `npm run test:e2e:cross-browser`: the page-load smoke test and axe at desktop and mobile on Firefox and WebKit (6 tests). The full Firefox and WebKit suite passed in nightly run 51831464240 at `1fa818f` (20 tests per browser, 69 passed and 18 skipped across all three browsers). A nightly `cross-browser` workflow runs the full suite on all three browsers; it is advisory and not a required check.

Tools used: Playwright 1.66.1, Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2, axe-core 4.14.1 through `@axe-core/playwright`. Run on macOS with Node v26.10.0 and npm 11.19.1. The Firefox keyboard tests are slow (about 25–55 s with tracing) and need the 90 s test timeout in `playwright.config.ts`. WebKit on macOS skips links with Tab unless Full Keyboard Access is on, so the WebKit keyboard run starts at the skip link directly.

## What the browser tests cover

Smoke tests (`tests/e2e/app-smoke.spec.ts`, 5 tests):

- Page loads with no page errors; the main sections are visible.
- Roadmap ticks count correctly, reset asks for confirmation, and no tick is marked as passed.
- Rule catalogue basis filters show the expected counts and the basis note on rule details.
- Validation lab derives in-progress, done, failed and stale status from attached evidence.
- Validation lab exclusion validation, export, rejected malformed import and valid import round trip.
- Validation lab legacy v1 notice, malformed saved data rejection, and preservation of the legacy record.

Accessibility tests (`tests/e2e/a11y.spec.ts`, 11 tests):

- axe with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` at 1440×900, 390×844 and 320×640.
- No page-level horizontal overflow at 390 px and 320×256 (400% zoom of 1280×1024).
- Keyboard focus is visible and not obscured or offscreen for the first 40 Tab stops from the top, with reduced motion, at all three viewports. A focus that repeats on the same element more than five times is reported as a possible trap.
- WCAG 1.4.12 text spacing override does not cause horizontal scroll at 320 and 1440 px.
- Forced colors mode: axe reports zero violations and the page stays usable.
- Motion follows `prefers-reduced-motion`.
- Interactive targets are at least 24×24 CSS px at all three viewports. Links inline in a sentence use the WCAG 2.2 target-size exception.

axe limitation: axe checks a subset of WCAG 2.2. Its only WCAG 2.2 AA rule (`target-size`) is off by default, so the 24×24 px check here is a separate Playwright test, not an axe result. Incomplete axe results are attached to the test report and need human review.

Resilience tests (`tests/e2e/resilience.spec.ts`, 4 tests):

- Print media emulation at 1440×900: the page has visible text and a visible `<main>`, with no horizontal scroll. This is browser media emulation only; it does not check paper size, page breaks or PDF output.
- Emulated dark color scheme: the page keeps the default light palette (background `#e6e9e3`, ink `#0d1210`). The handbook has no dark theme; this is not a dark-theme check.
- Long-string injection: a 96-character unbroken token and accented pseudo-text are added to up to 30 leaf text nodes in `<main>` at 320 and 1440 px; the page does not scroll horizontally. This is DOM stress, not real translated or user content.
- Touch input: in a 390×844 touch context, a tap on “Sections” opens the mobile menu, and a tap on the “Rules” link closes it and moves to `#rules`. It does not cover gestures, drag or pinch zoom.

For consumer apps, the kit templates add optional checks for RTL direction, long-string injection, print media, simulated offline/500 API responses and ARIA snapshots of landmarks and forms. They skip unless their env switch is set. See `repo-kit/docs/TOOLCHAIN.md` and the template headers for usage and limits.

The UI was also viewed in Chromium screenshots at 1440 px desktop and 390 px mobile (hero, mapping table and Validation lab).

## Defects found and fixed

| Finding | Evidence | Fix |
| --- | --- | --- |
| Mapping table scroll area was not keyboard focusable. | axe `scrollable-region-focusable` (serious) at 390 and 320. | The overflow wrapper in `src/components/Method.tsx` now has `role="region"`, an `aria-label` and `tabIndex={0}`. |
| Page overflowed horizontally at 390 px. | `scrollWidth` 1163 against `clientWidth` 390 (769 px overflow). The Roadmap step grid let a code block widen its mobile column. | Added `min-w-0` to the step content in `src/components/Roadmap.tsx`. |
| Page still overflowed by 301 px at 390 px after the Roadmap fix. | The portable-kit grid widened on `CodeBlock`. | Added `min-w-0` to the `CodeBlock` root in `src/components/ui.tsx`. The overflow test now reports 0 at 390 and 320. |
| `aria-label` on plain `div` and `pre` elements. | axe incomplete `aria-prohibited-attr` (19 nodes). | The score in `src/components/Hero.tsx` now uses visually hidden "Score" and "out of 100" text. Code blocks in `src/components/ui.tsx` and `src/components/Kit.tsx` now use `role="region"`. |
| Some interactive targets were below 24×24 px. | 163 targets at desktop 1440: 20×20 `.tick` checkboxes, a 13×13 independent-reviewer checkbox, a 19 px-tall repository link, and 12 footer source links 18 px tall (11 to 12 visible by viewport). The 13×13 and 20×20 checkboxes sit inside clickable labels, but the controls themselves were smaller than 24 px. | `.tick` is now 24×24 in `src/index.css`; the independent-reviewer checkbox uses `.tick` in `src/components/ValidationLab.tsx`; the sidebar repository link has vertical padding (`py-1`, 27 px tall) in `src/components/Rail.tsx`; the footer source links are `inline-block py-1` (about 26 px tall) in `src/App.tsx`. The target-size test asserts no small targets outside inline sentence links at all three viewports. |
| Hit-list buttons failed accessible-name matching. | axe `label-content-name-mismatch` (serious, WCAG 2.5.3) on 18 hero hit-list buttons at 1440, 390 and 320 px after adding the `wcag21a` tag. The `aria-label` did not contain the visible text. | Removed the `aria-label` in `src/components/Hero.tsx`. The button now uses its visible text as the accessible name, plus a visually hidden "Select that line in the editor." phrase. |
| Long unbroken strings widened the page at 320 px. | New long-string injection test: 1229 px horizontal overflow at 320 px after inserting a 96-character token into leaf text nodes. | `body` in `src/index.css` now has `overflow-wrap: anywhere`. The test reports no horizontal scroll at 320 and 1440 px. |

## Manual review items axe could not decide

- At 1440×900, axe returned no violations but 197 incomplete `color-contrast` nodes: 118 "partially obscured by another element" (mostly items in the scrollable "Try the wire" hit list or clipped areas) and 79 "contains only non-text characters" (code tokens and symbols). A separate browser calculation resolved the computed foreground and background colors for all 197 and found 0 below the WCAG AA threshold (4.5:1 for normal text, 3:1 for large text). This is a computed-color check, not an axe pass.
- The keyboard check covers the first 40 Tab stops from the top of the page with reduced motion at each viewport. It does not cover every control in the Validation Lab forms, keyboard traps that need a full flow, or Escape handling in overlays. Dragging movements (2.5.7), consistent help (3.2.6), redundant entry (3.3.7) and accessible authentication (3.3.8) remain manual checks.
- The reduced-motion test checks `.rise`, `.wire-draw`, `.press` and `.tick` on the page, not every transition in every open panel.

## Limits

The focus-template checks read only the focused element, not pseudo-elements, parents or siblings, and do not measure contrast, size or obscuring; they were verified on Chromium only. Not checked in this pass: screen readers (VoiceOver, NVDA), a full keyboard-only walkthrough of every control, overlay focus return and Escape, or all form error states. Firefox and WebKit run the full suite only in the nightly advisory workflow. The required PR gate runs only the small Firefox and WebKit subset: the page-load smoke test and axe at desktop and mobile. It does not run keyboard focus, resilience or focus-template tests on those browsers. The handbook has no dark theme, no RTL locale and no offline/API failure state to test (it is one static page). Print is media emulation only, not pagination or PDF output. Automated checks do not certify WCAG 2.2 AA. No independent accessibility review has been done.
