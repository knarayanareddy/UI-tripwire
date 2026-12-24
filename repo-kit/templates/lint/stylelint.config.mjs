// Optional Stylelint config example. This repo does not install or run Stylelint by default.
// Purpose: flag raw hex colors (use design tokens instead) and !important declarations.
// Install (version checked 2026-12-23): npm i -D stylelint@18.2.0
// Run on plain CSS: npx stylelint "src/**/*.css"
// For SCSS or other syntaxes, add the matching customSyntax package (for example postcss-scss) and a parser dependency first.
// Static-only limit: parses stylesheet source only. It cannot check rendered contrast, final cascade results,
// inline styles, Tailwind utility classes, CSS-in-JS values or runtime theme switching.
// Not a WCAG conformance result. A clean lint run does not prove colors, focus styles or contrast are correct.
// color-no-hex does not know your token names. Exempt token definition files if needed instead of weakening the rule.
export default {
  rules: {
    'color-no-hex': [true, { message: 'Use a design token instead of the raw hex color %s.' }],
    'declaration-no-important': [true, { message: 'Avoid !important. Fix selector specificity or layering instead.' }],
  },
};
