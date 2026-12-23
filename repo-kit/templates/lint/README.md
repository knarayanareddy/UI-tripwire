# Optional linter config examples

These files are starter examples for source-level checks in a project under review. They are optional. This repository does not install these tools or run them in its CI. Nothing here adds a dependency or a required gate.

| File | Tool | Purpose | Copy or use as | Install and run | Static-only limit |
| --- | --- | --- | --- | --- | --- |
| `eslint.config.mjs` | ESLint + `eslint-plugin-jsx-a11y` | Flag common JSX accessibility mistakes in source. | Project root `eslint.config.mjs` (flat config). | `npm i -D eslint@9.39.5 @eslint/js@9.39.5 eslint-plugin-jsx-a11y@6.10.2 globals@17.15.1` then `npx eslint .` | Reads source syntax only. Cannot check rendered DOM, contrast, focus order, keyboard traps, layout, motion or runtime states. |
| `stylelint.config.mjs` | Stylelint | Flag raw hex colors and `!important` in stylesheets. | Project root `stylelint.config.mjs`. | `npm i -D stylelint@18.2.0` then `npx stylelint "src/**/*.css"` | Parses stylesheet source only. Cannot check rendered contrast, cascade results, inline styles, utility classes, CSS-in-JS values or theme switching. |
| `htmlvalidate.config.mjs` | html-validate | Validate static or built HTML structure and some static accessibility attributes. | Copy to project root `.htmlvalidate.mjs`, or pass with `--config htmlvalidate.config.mjs`. | `npm i -D html-validate@11.30.0` then `npx html-validate "dist/**/*.html"` | Checks markup structure and attributes only. Cannot check rendered behavior, computed styles, contrast, keyboard flow, layout, motion or runtime states. |

Versions were checked on 2026-12-23. Each example was tried on 2026-12-23 with one intentional violation and reported the expected rule. The stylelint example targets plain `.css`; add `postcss-scss` (versions checked: 4.0.9) and `customSyntax: 'postcss-scss'` before linting `.scss` files. ESLint 9 is named because `eslint-plugin-jsx-a11y` 6.10.2 declares peer support for ESLint 3-9 only; ESLint 10 was not tested with it. Re-check each upstream package before relying on it. These examples are starting points: tune rules to the project and add parsers or plugins for TypeScript, Vue, Svelte or other syntax not covered here.

## Limits

- These checks are static. They do not see the rendered page and are not a replacement for the browser checks in `templates/playwright/` or manual testing.
- A clean lint run is **not a WCAG conformance result**, not an accessibility audit and not evidence that an interface is usable. Lint failures are candidates for review.
- `stylelint` `color-no-hex` is a convention check, not a contrast check. Design-token files may need a scoped exception.
- Do not claim coverage for files, routes, states or themes that were not linted or rendered.
- Do not turn advisory findings into a hard CI gate without reviewing false positives and recording the scope.
