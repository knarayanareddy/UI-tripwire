// Optional ESLint flat config example. This repo does not install or run ESLint by default.
// Purpose: catch common source-level React/JSX accessibility mistakes using eslint-plugin-jsx-a11y.
// Install (versions checked 2026-12-23): npm i -D eslint@9.39.5 @eslint/js@9.39.5 eslint-plugin-jsx-a11y@6.10.2 globals@17.15.1
// ESLint 9 is used because eslint-plugin-jsx-a11y 6.10.2 declares peer support for ESLint 3-9 only.
// Run: npx eslint .
// Static-only limit: reads source syntax only. It cannot check rendered DOM, computed styles, color contrast,
// focus order, keyboard traps, responsive overflow, motion or runtime states.
// Not a WCAG conformance result. A clean lint run does not prove an interface is accessible or usable.
// For TypeScript or Vue/Svelte files, add the matching parser/plugin from that project's own tooling;
// this example targets plain JavaScript and JSX files.
import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', '.ui-tripwire/**'],
  },
  js.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      // Add project-specific exceptions here with a reason. Prefer targeted overrides to disabling the plugin.
    },
  },
];
