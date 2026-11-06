// ESLint config - lints only HSG code (src/app/hsg-*, src/app/services/hsg-*, src/app/models/hsg.*).
// SLSP and ExLibris files are not matched by any `files` pattern and therefore not linted.
// Rules enforce the guidelines in AGENTS.md where a tool can check them.
// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const rxjsX = require('eslint-plugin-rxjs-x');

const hsgTypeScriptFiles = [
  'src/app/hsg-*/**/*.ts',
  'src/app/services/hsg-*.ts',
  'src/app/models/hsg.*.ts',
];
const hsgTemplateFiles = ['src/app/hsg-*/**/*.html'];

module.exports = tseslint.config(
  {
    // HSG code is TypeScript/HTML only - don't let ESLint walk build output and plain JS files
    ignores: ['dist/**', '**/*.js', '**/*.mjs', '**/*.cjs'],
  },
  {
    files: hsgTypeScriptFiles,
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    // type information is needed by the rxjs-x rules
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    plugins: { 'rxjs-x': rxjsX },
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'custom', style: 'kebab-case' },
      ],
      '@angular-eslint/prefer-standalone': 'error',
      // AGENTS.md: always write public / private / protected
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        { accessibility: 'explicit', overrides: { constructors: 'no-public' } },
      ],
      // AGENTS.md: no leftover debug output
      'no-console': ['error', { allow: ['warn', 'error'] }],
      // use the interfaces in src/app/models/hsg.models.ts (or `unknown`) for data from the NDE shell
      '@typescript-eslint/no-explicit-any': 'error',
      // AGENTS.md: logic in pipe(), empty subscribe()
      'rxjs-x/no-subscribe-handlers': 'warn',
    },
  },
  {
    files: hsgTemplateFiles,
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/button-has-type': 'error',
    },
  },
);
