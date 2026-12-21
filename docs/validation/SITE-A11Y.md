# Own-site browser and accessibility check

**Date:** 2026-12-19. **Scope:** the interactive handbook in `src/`. **Result:** 12 Playwright tests pass after the fixes below, and axe reports zero automated WCAG A/AA violations at 1440×900, 390×844 and 320×640. This is a self-check, not an independent audit or a WCAG conformance claim.

## How to run

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` builds the app and serves `dist/` with `vite preview` on `127.0.0.1:4173`. CI runs the same command on Node 22 and 24 in the `e2e` job.

Tools used: Playwright 1.66.1, Chromium 161.0.8219.4, axe-core 4.14.1 through `@axe-core/playwright`. Run on macOS with Node v26.10.0 and npm 11.19.1.

## What the browser tests cover

Smoke tests (`tests/e2e/app-smoke.spec.ts`, 5 tests):

- Page loads with no page errors; the main sections are visible.
- Roadmap ticks count correctly, reset asks for confirmation, and no tick is marked as passed.
- Rule catalogue basis filters show the expected counts and the basis note on rule details.
- Validation lab derives in-progress, done, failed and stale status from attached evidence.
- Validation lab exclusion validation, export, rejected malformed import and valid import round trip.
- Validation lab legacy v1 notice, malformed saved data rejection, and preservation of the legacy record.

Accessibility tests (`tests/e2e/a11y.spec.ts`, 7 tests):

- axe with tags `wcag2a`, `wcag2aa`, `wcag21aa` and `wcag22aa` at 1440×900, 390×844 and 320×640.
- No page-level horizontal overflow at 390 px and 320 px.
- Keyboard focus is visible and not obscured or offscreen for the first 40 Tab stops from the top at 1440×900, with reduced motion.
- Motion follows `prefers-reduced-motion`.
- Interactive targets are at least 24×24 CSS px at all three viewports. Links inline in a sentence use the WCAG 2.2 target-size exception.

The UI was also viewed in Chromium screenshots at 1440 px desktop and 390 px mobile (hero, mapping table and Validation lab).

## Defects found and fixed

| Finding | Evidence | Fix |
| --- | --- | --- |
| Mapping table scroll area was not keyboard focusable. | axe `scrollable-region-focusable` (serious) at 390 and 320. | The overflow wrapper in `src/components/Method.tsx` now has `role="region"`, an `aria-label` and `tabIndex={0}`. |
| Page overflowed horizontally at 390 px. | `scrollWidth` 1163 against `clientWidth` 390 (769 px overflow). The Roadmap step grid let a code block widen its mobile column. | Added `min-w-0` to the step content in `src/components/Roadmap.tsx`. |
| Page still overflowed by 301 px at 390 px after the Roadmap fix. | The portable-kit grid widened on `CodeBlock`. | Added `min-w-0` to the `CodeBlock` root in `src/components/ui.tsx`. The overflow test now reports 0 at 390 and 320. |
| `aria-label` on plain `div` and `pre` elements. | axe incomplete `aria-prohibited-attr` (19 nodes). | The score in `src/components/Hero.tsx` now uses visually hidden "Score" and "out of 100" text. Code blocks in `src/components/ui.tsx` and `src/components/Kit.tsx` now use `role="region"`. |
| Some interactive targets were below 24×24 px. | 163 targets at desktop 1440: 20×20 `.tick` checkboxes, a 13×13 independent-reviewer checkbox, a 19 px-tall repository link, and 12 footer source links 18 px tall (11 to 12 visible by viewport). The 13×13 and 20×20 checkboxes sit inside clickable labels, but the controls themselves were smaller than 24 px. | `.tick` is now 24×24 in `src/index.css`; the independent-reviewer checkbox uses `.tick` in `src/components/ValidationLab.tsx`; the sidebar repository link has vertical padding (`py-1`, 27 px tall) in `src/components/Rail.tsx`; the footer source links are `inline-block py-1` (about 26 px tall) in `src/App.tsx`. The target-size test asserts no small targets outside inline sentence links at all three viewports. |

## Manual review items axe could not decide

- At 1440×900, axe returned no violations but 197 incomplete `color-contrast` nodes: 118 "partially obscured by another element" (mostly items in the scrollable "Try the wire" hit list or clipped areas) and 79 "contains only non-text characters" (code tokens and symbols). A separate browser calculation resolved the computed foreground and background colors for all 197 and found 0 below the WCAG AA threshold (4.5:1 for normal text, 3:1 for large text). This is a computed-color check, not an axe pass.
- The keyboard check covers the first 40 Tab stops from the top of the page with reduced motion. It does not cover every control in the Validation Lab forms.
- The reduced-motion test checks `.rise`, `.wire-draw`, `.press` and `.tick` on the page, not every transition in every open panel.

## Limits

Not checked in this pass: screen readers (VoiceOver, NVDA), browser zoom and reflow at 400%, text-spacing overrides, forced-colors or high-contrast mode, a full keyboard walkthrough of every control, or all form error states. The site has no dark theme. Automated checks do not certify WCAG 2.2 AA. No independent accessibility review has been done.
