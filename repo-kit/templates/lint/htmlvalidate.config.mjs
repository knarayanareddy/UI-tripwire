// Optional html-validate config example. This repo does not install or run html-validate by default.
// Purpose: validate built or static HTML structure and some static accessibility attributes.
// Install (version checked 2026-12-23): npm i -D html-validate@11.30.0
// Run: npx html-validate "dist/**/*.html"
// Copy this file to the project root as .htmlvalidate.mjs, or pass it with --config htmlvalidate.config.mjs.
// Static-only limit: checks markup structure and attributes in the HTML you point it at. It cannot check
// rendered behavior, computed styles, contrast, keyboard flow, responsive layout, motion or runtime states.
// Not a WCAG conformance result. A valid HTML document can still fail WCAG in the rendered interface.
import { defineConfig } from 'html-validate';

export default defineConfig({
  extends: ['html-validate:recommended'],
});
